// Cross-check read-only public HTTP evidence against an optional local cPanel export.
// No network requests, filesystem scans, or disclosure of non-public paths.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";
import { productionRoutes } from "../src/content.mjs";
import { alternatePaths } from "./live-probes.mjs";

const output = fileURLToPath(new URL("../reports/", import.meta.url));
const livePath = process.argv[2] || join(output, "live-watch.json");
const exportPath = process.argv[3] || join(output, "export-parity.json");
const expected = [...new Set(productionRoutes)];
const known = new Set(expected);
const origin = "https://actionavocat.ca";
const validDate = value => typeof value === "string" && Number.isFinite(Date.parse(value));

async function loadJson(path) {
  try { return JSON.parse(await readFile(path, "utf8")); }
  catch { return null; }
}
function byKnownPath(rows, key) {
  const groups = new Map();
  for (const row of rows) {
    if (!row || !known.has(row[key])) continue;
    const group = groups.get(row[key]) || [];
    group.push(row);
    groups.set(row[key], group);
  }
  return groups;
}
function validLiveRow(row, path) {
  if (typeof row?.ok !== "boolean") return false;
  if (row.status !== null && (!Number.isInteger(row.status) || row.status < 100 || row.status > 599)) return false;
  if (!row.ok) return true;
  const allowed = new Set(path === "/" ? ["/", "/index.html"] : [path, path + "/", ...alternatePaths(path)]);
  return row.status === 200 && row.html === true && allowed.has(row.finalPath);
}
function validExportRow(row, path) {
  if (typeof row?.missing !== "boolean" || !Array.isArray(row.present)) return false;
  const allowed = new Set(path === "/" ? ["/index.html"] : alternatePaths(path));
  return row.present.every(file => allowed.has(file)) &&
    new Set(row.present).size === row.present.length &&
    row.missing === (row.present.length === 0);
}
export function triage(live, exported) {
  if (!live || live.origin !== origin || !validDate(live.checkedAt) ||
      live.productionChanged !== false || !Array.isArray(live.routes))
    throw new Error("Live report missing/invalid or wrong origin.");
  const observations = byKnownPath(live.routes, "path");
  const exportMetadataValid = exported?.inspectedLocally === true &&
    exported.sourceFilesCopied === false && exported.exportLocationIncluded === false &&
    validDate(exported.createdAt) && Array.isArray(exported.routes);
  const files = exportMetadataValid ? byKnownPath(exported.routes, "route") : new Map();
  const rows = expected.map(path => {
    const group = observations.get(path) || [];
    const fileGroup = files.get(path) || [];
    const file = fileGroup.length === 1 && validExportRow(fileGroup[0], path) ? fileGroup[0] : null;
    const exportHasFile = file ? !file.missing : null;
    if (group.length !== 1 || !validLiveRow(group[0], path)) {
      return {path, httpStatus: null, liveOk: false, liveVerified: false, exportHasFile,
        nextStep: group.length === 0 ? "missing-live-evidence" :
          group.length > 1 ? "duplicate-live-evidence" : "invalid-live-evidence"};
    }
    const row = group[0];
    let nextStep = "healthy";
    if (!row.ok) {
      if (row.status !== 404) nextStep = "investigate-http-response";
      else if (!file) nextStep = exported == null ? "export-required-cannot-diagnose" :
        "invalid-or-incomplete-export-report";
      else if (!file.missing) nextStep = "file-present-check-document-root-and-apache";
      else nextStep = "file-missing-check-original-backup";
    }
    return {path, httpStatus: row.status, liveOk: row.ok, liveVerified: true, exportHasFile, nextStep};
  });
  const verified = rows.filter(row => row.liveVerified);
  const failures = verified.filter(row => !row.liveOk).length;
  const healthy = verified.length - failures;
  const unverified = rows.length - verified.length;
  const summaryConsistent = live.checked === rows.length && live.healthy === healthy &&
    live.failed === failures && live.routes.length === rows.length;
  const liveReportComplete = unverified === 0 && summaryConsistent;
  const exportObservedRoutes = rows.filter(row => row.exportHasFile !== null).length;
  const exportEvidenceComplete = exportMetadataValid && exportObservedRoutes === rows.length &&
    exported.routes.length === rows.length && exported.checkedRoutes === rows.length &&
    exported.matchedRoutes === rows.filter(row => row.exportHasFile === true).length &&
    exported.missingRoutes === rows.filter(row => row.exportHasFile === false).length;
  return {
    analyzedAt: new Date().toISOString(), checkedAt: live.checkedAt,
    source: "public-live-status-and-optional-local-export",
    expectedRoutes: rows.length, liveRoutes: verified.length, liveHealthy: healthy,
    liveFailures: failures, unverifiedRoutes: unverified, liveReportComplete,
    allHistoricalRoutesHealthy: liveReportComplete && failures === 0,
    comparedWithExport: exportObservedRoutes > 0, exportObservedRoutes,
    exportEvidenceComplete, productionModified: false, releaseApproved: false, routes: rows
  };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = triage(await loadJson(livePath), await loadJson(exportPath));
    await mkdir(output,{recursive:true});
    await writeFile(join(output,"recovery-triage.json"),JSON.stringify(result,null,2)+"\n");
    console.log("Triage LIVE "+result.liveHealthy+"/"+result.expectedRoutes+
      " routes saines; "+result.liveFailures+" échecs; "+result.unverifiedRoutes+
      " non vérifiées; export local "+(result.comparedWithExport ? "analysé" : "absent ou invalide")+
      "; aucune modification de production.");
    for(const x of result.routes.filter(row=>!row.liveOk))console.log(x.path+" | "+x.nextStep);
    if (!result.liveReportComplete || result.liveFailures) process.exitCode=1;
  } catch {
    console.error("Rapport LIVE invalide. Aucun nouveau verdict produit; ne pas réutiliser un ancien rapport.");
    process.exitCode=2;
  }
}
