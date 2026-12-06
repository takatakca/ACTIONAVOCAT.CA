// Public-only, read-only monitoring. No authentication, writes, or HTML storage.
import { mkdir, writeFile, appendFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { productionRoutes } from "../src/content.mjs";
import { alternatePaths, safePath, failureDiagnosis } from "./live-probes.mjs";

const origin = "https://actionavocat.ca";
const records = [];
const reportDir = fileURLToPath(new URL("../reports/", import.meta.url));
const excluded = /^\/(?:admin|apps|api|login|logout|wp-admin|\.well-known)(?:\/|$)/i;
async function check(path) {
  if (!path.startsWith("/") || excluded.test(path) ||
      !/^\/[A-Za-z0-9/_-]*?(?:\.html)?$/.test(path)) {
    return { status: null, ok: false, problem: "unsafe-path" };
  }
  try {
    const response = await fetch(origin + path, {
      method: "GET",
      redirect: "follow",
      headers: { "User-Agent": "ActionAvocat-ReadOnly-Monitor/2.0" },
      signal: AbortSignal.timeout(12000)
    });
    const final = new URL(response.url);
    const html = (response.headers.get("content-type") || "").includes("text/html");
    const body = html && response.ok ? await response.text() : "";
    const ok = response.ok && final.origin === origin && html && /<title[\s>]/i.test(body);
    return {
      status: response.status,
      ok,
      finalPath: final.origin === origin ? safePath(final.pathname) : "[external-redirect]",
      html: Boolean(html)
    };
  } catch (error) {
    return { status: null, ok: false, problem: error.name || "NetworkError" };
  }
}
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
    (primary.ok ? "" : " [" + row.diagnosis + "]"));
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
