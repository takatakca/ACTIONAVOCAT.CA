import test from "node:test";
import assert from "node:assert/strict";
import { triage } from "../scripts/triage-live.mjs";
import { productionRoutes } from "../src/content.mjs";

const timestamp = "2026-12-14T10:20:37.356Z";
const civil = "/service/droit-civil/mise-en-demeure";
const services = "/services";
const liveRow = (path, status=200) => ({path, status, ok:status===200, html:true, finalPath:path});
const report = (routes) => ({origin:"https://actionavocat.ca", checkedAt:timestamp,
  productionChanged:false, checked:routes.length, healthy:routes.filter(x=>x.ok===true).length,
  failed:routes.filter(x=>x.ok===false).length, routes});
const exportReport = (routes) => ({createdAt:timestamp, inspectedLocally:true,
  sourceFilesCopied:false, exportLocationIncluded:false, checkedRoutes:routes.length,
  matchedRoutes:routes.filter(x=>x.missing===false).length, missingRoutes:routes.filter(x=>x.missing===true).length, routes});
const get = (r,path) => r.routes.find(row=>row.path===path);

test("LIVE triage avoids guessing root cause without a cPanel export", () => {
  const r=triage(report([liveRow("/"),liveRow(civil,404),liveRow("/admin",403)]),null);
  assert.equal(r.liveRoutes,2);
  assert.equal(r.liveFailures,1);
  assert.equal(r.unverifiedRoutes,productionRoutes.length-2);
  assert.equal(get(r,civil).nextStep,"export-required-cannot-diagnose");
  assert.equal(r.allHistoricalRoutesHealthy,false);
  assert.equal(r.releaseApproved,false);
  assert.equal(r.productionModified,false);
  assert.ok(!JSON.stringify(r).includes("/admin"));
});
test("LIVE triage distinguishes files present on disk from files absent", () => {
  const exported=exportReport([
    {route:civil,missing:false,present:[civil+".html"]},
    {route:services,missing:true,present:[]}
  ]);
  const r=triage(report([liveRow(civil,404),liveRow(services,404)]),exported);
  assert.equal(r.comparedWithExport,true);
  assert.equal(r.exportEvidenceComplete,false);
  assert.equal(get(r,civil).nextStep,"file-present-check-document-root-and-apache");
  assert.equal(get(r,services).nextStep,"file-missing-check-original-backup");
  assert.equal(r.liveFailures,2);
});
test("an empty, incomplete or duplicate report never passes the historical route gate",()=>{
  const empty=triage(report([]),null);
  assert.equal(empty.unverifiedRoutes,productionRoutes.length);
  assert.equal(empty.liveReportComplete,false);
  const rows=productionRoutes.map(path=>liveRow(path));
  const incomplete=triage(report(rows.slice(0,-1)),null);
  assert.equal(incomplete.liveReportComplete,false);
  const duplicate=triage(report([...rows,liveRow("/")]),null);
  assert.equal(get(duplicate,"/").nextStep,"duplicate-live-evidence");
  assert.equal(duplicate.liveReportComplete,false);
});
test("truthy, inconsistent and off-route successes are unverified",()=>{
  for(const row of [
    {...liveRow(civil),ok:"false"},
    {...liveRow(civil),status:404},
    {...liveRow(civil),html:false},
    {...liveRow(civil),finalPath:"/"}
  ]) {
    const r=triage(report([row]),null);
    assert.equal(get(r,civil).liveVerified,false);
    assert.equal(get(r,civil).nextStep,"invalid-live-evidence");
  }
});
test("only complete coherent evidence establishes historical HTTP health, never release approval",()=>{
  const input=report(productionRoutes.map(path=>liveRow(path)));
  const r=triage(input,null);
  assert.equal(r.liveHealthy,productionRoutes.length);
  assert.equal(r.allHistoricalRoutesHealthy,true);
  assert.equal(r.releaseApproved,false);
  assert.equal(triage({...input,healthy:0},null).allHistoricalRoutesHealthy,false);
  assert.throws(()=>triage({...input,origin:"https://example.invalid"},null),/wrong origin/);
});
test("malformed export records do not determine cause and non-404 failures stay separate",()=>{
  const bad=exportReport([{route:civil,missing:false,present:[]}]);
  const r=triage(report([liveRow(civil,404),liveRow(services,503)]),bad);
  assert.equal(get(r,civil).exportHasFile,null);
  assert.equal(get(r,civil).nextStep,"invalid-or-incomplete-export-report");
  assert.equal(get(r,services).nextStep,"investigate-http-response");
  const good=exportReport([{route:civil,missing:true,present:[]}]);
  assert.equal(get(triage(report([liveRow(civil,403)]),good),civil).nextStep,"investigate-http-response");
});
