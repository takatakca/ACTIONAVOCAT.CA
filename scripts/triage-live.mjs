// Cross-check a live HTTP report with an optional local cPanel export report.
// No network requests and no filesystem scans; reports contain only known URLs.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";
import { productionRoutes } from "../src/content.mjs";

const output = fileURLToPath(new URL("../reports/", import.meta.url));
const livePath = process.argv[2] || join(output, "live-watch.json");
const exportPath = process.argv[3] || join(output, "export-parity.json");
const known = new Set(productionRoutes);

async function loadJson(path) {
  try { return JSON.parse(await readFile(path, "utf8")); }
  catch { return null; }
}
export function triage(live, exported) {
  if (!live || !Array.isArray(live.routes)) throw new Error("Live report JSON missing/invalid.");
  const files = new Map(
    Array.isArray(exported?.routes) ?
      exported.routes.filter(r => known.has(r.route)).map(r => [r.route, r]) : []
  );
  const rows = [];
  for (const row of live.routes) {
    if (!known.has(row.path)) continue;
    const file = files.get(row.path);
    let nextStep = "healthy";
    if (!row.ok) {
      if (!file) nextStep = "export-required-cannot-diagnose";
      else if (file.missing === false) nextStep = "file-present-check-document-root-and-apache";
      else if (file.missing === true) nextStep = "file-missing-check-original-backup";
      else nextStep = "invalid-export-report";
    }
    rows.push({ path: row.path, httpStatus: row.status ?? null, liveOk: Boolean(row.ok),
      exportHasFile: file ? file.missing === false : null, nextStep });
  }
  return {
    analyzedAt: new Date().toISOString(),
    source: "public-live-status-and-optional-local-export",
    liveRoutes: rows.length,
    liveFailures: rows.filter(r => !r.liveOk).length,
    comparedWithExport: files.size > 0,
    productionModified: false,
    releaseApproved: false,
    routes: rows
  };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
const live=await loadJson(livePath);
if (!live) {
  console.error("Aucun rapport live lisible. Utiliser l'artefact GitHub Actions live-watch.json.");
  process.exitCode=2;
} else {
  const result=triage(live,await loadJson(exportPath));
  await mkdir(output,{recursive:true});
  await writeFile(join(output,"recovery-triage.json"),JSON.stringify(result,null,2)+"\n");
  console.log("Triage LIVE "+result.liveFailures+"/"+result.liveRoutes+
    " échecs; export local "+(result.comparedWithExport ? "analysé" : "absent")+
    "; aucune modification de production.");
  for(const x of result.routes.filter(r=>!r.liveOk))console.log(x.path+" | "+x.nextStep);
  if (result.liveFailures) process.exitCode=1;
}

}
