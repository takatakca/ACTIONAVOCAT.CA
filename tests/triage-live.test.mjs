import test from "node:test";
import assert from "node:assert/strict";
import { triage } from "../scripts/triage-live.mjs";

test("LIVE triage avoids guessing root cause without a cPanel export", () => {
  const live={routes:[
    {path:"/",ok:true,status:200},
    {path:"/service/droit-civil/mise-en-demeure",ok:false,status:404},
    {path:"/admin",ok:false,status:403}
  ]};
  const r=triage(live,null);
  assert.equal(r.liveRoutes,2);
  assert.equal(r.liveFailures,1);
  assert.equal(r.routes[1].nextStep,"export-required-cannot-diagnose");
  assert.equal(r.releaseApproved,false);
  assert.equal(r.productionModified,false);
  assert.ok(!JSON.stringify(r).includes("/admin"));
});
test("LIVE triage distinguishes files present on disk from files absent", () => {
  const live={routes:[
    {path:"/service/droit-civil/mise-en-demeure",ok:false,status:404},
    {path:"/services",ok:false,status:404}
  ]};
  const exported={routes:[
    {route:"/service/droit-civil/mise-en-demeure",missing:false},
    {route:"/services",missing:true}
  ]};
  const r=triage(live,exported);
  assert.equal(r.comparedWithExport,true);
  assert.equal(r.routes[0].nextStep,"file-present-check-document-root-and-apache");
  assert.equal(r.routes[1].nextStep,"file-missing-check-original-backup");
  assert.equal(r.liveFailures,2);
});
