// Public-only, read-only monitoring. No authentication, writes, or HTML storage.
import { mkdir, writeFile, appendFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { productionRoutes } from "../src/content.mjs";
import { alternatePaths, failureDiagnosis, probePublicRoute } from "./live-probes.mjs";

const origin = "https://actionavocat.ca";
const records = [];
const reportDir = fileURLToPath(new URL("../reports/", import.meta.url));
const check = path => probePublicRoute(path, { origin });
for (const path of [...new Set(productionRoutes)]) {
  const primary = await check(path);
  const probes = [];
  if (!primary.ok && primary.status === 404) {
    for (const alternate of alternatePaths(path)) {
      const result = await check(alternate);
      probes.push({ path: alternate, ...result });
      if (result.ok) break;
    }
  }
  const row = { path, ...primary, diagnosis: failureDiagnosis(primary, probes), alternates: probes };
  records.push(row);
  console.log((primary.ok ? "OK   " : "FAIL ") +
    String(primary.status ?? "ERR") + " " + path + " → " + (primary.finalPath || "-") +
    (primary.ok ? "" : " [" + row.diagnosis + (row.problem ? ": " + row.problem : "") + "]"));
}
const failed = records.filter((row) => !row.ok);
const suspectedRewrite = failed.filter((row) => row.diagnosis.includes("rewrite-suspected"));
const report = {
  checkedAt: new Date().toISOString(),
  origin,
  gitSha: process.env.GITHUB_SHA || null,
  checked: records.length,
  healthy: records.length - failed.length,
  failed: failed.length,
  suspectedRewrite: suspectedRewrite.length,
  productionChanged: false,
  routes: records
};
await mkdir(reportDir, { recursive: true });
await writeFile(join(reportDir, "live-watch.json"), JSON.stringify(report, null, 2) + "\n", "utf8");
const summary = [
  "## ACTIONAVOCAT.CA - surveillance des routes publiques",
  "",
  "| Vérification | Résultat |",
  "| --- | --- |",
  "| Routes | " + report.checked + " |",
  "| HTTP 200 HTML | " + report.healthy + " |",
  "| Échecs | " + report.failed + " |",
  "| Variantes disponibles (réécriture à investiguer) | " + report.suspectedRewrite + " |",
  "",
  ...(failed.length ? [
    "### URLs en échec",
    "",
    ...failed.map((row) => "- " + row.path + " : HTTP " + (row.status ?? "ERR") + " — " + row.diagnosis),
    ""
  ] : ["Aucun échec.", ""]),
  "Lecture seule. La production n'a pas été modifiée.",
  ""
].join("\n");
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, summary);
console.log("RAPPORT : " + report.healthy + "/" + report.checked +
  " OK ; " + report.failed + " échecs ; " + report.suspectedRewrite +
  " pistes de réécriture. Report: reports/live-watch.json");
if (failed.length) process.exitCode = 1;
