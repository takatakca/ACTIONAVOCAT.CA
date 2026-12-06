// Inspect only expected public file paths inside a locally-provided export.
// No traversal of private directories, no uploads, no HTML reads, no mutation
// to the export, and no filenames from outside the allowlist are reported.
import { lstat, mkdir, realpath, writeFile } from "node:fs/promises";
import { resolve, relative, join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { productionRoutes } from "../src/content.mjs";

const provided = process.argv[2];
if (!provided || provided.startsWith("-")) {
  console.error("Usage: npm run audit:export -- /chemin/vers/document-root-exporte");
  process.exit(2);
}
const root = resolve(provided);
try {
  const stat = await lstat(root);
  if (!stat.isDirectory() || stat.isSymbolicLink()) throw Error("not-a-directory");
} catch {
  console.error("Le chemin fourni ne désigne pas un dossier local accessible.");
  process.exit(2);
}
const resolvedRoot = await realpath(root);
const reportDir = fileURLToPath(new URL("../reports/", import.meta.url));
async function safeEntry(path, expectedType = "file") {
  const target = resolve(root, "." + path);
  const rel = relative(root, target);
  if (rel === ".." || rel.startsWith(".." + sep) || rel.startsWith(sep)) return false;
  try {
    const stat = await lstat(target);
    if (stat.isSymbolicLink()) return false;
    if (expectedType === "file" && !stat.isFile()) return false;
    if (expectedType === "directory" && !stat.isDirectory()) return false;
    const physical = await realpath(target);
    const realRel = relative(resolvedRoot, physical);
    return realRel !== ".." && !realRel.startsWith(".." + sep) && !realRel.startsWith(sep);
  } catch {
    return false;
  }
}
const routes = [];
for (const path of [...new Set(productionRoutes)]) {
  if (!/^\/[a-z0-9/_-]*$/i.test(path)) throw Error("Invalid public route");
  const candidates = path === "/" ? ["/index.html"] :
    [path + ".html", path.replace(/\/+$/, "") + "/index.html"];
  const present = [];
  for (const name of candidates) {
    if (await safeEntry(name)) present.push(name);
  }
  routes.push({ route: path, candidates, present, missing: present.length === 0 });
}
const protectedMarkers = [];
for (const path of ["/.htaccess", "/admin", "/apps"]) {
  protectedMarkers.push({ path, exists: await safeEntry(path, path === "/.htaccess" ? "file" : "directory") });
}
const report = {
  createdAt: new Date().toISOString(),
  inspectedLocally: true,
  sourceFilesCopied: false,
  exportLocationIncluded: false,
  checkedRoutes: routes.length,
  matchedRoutes: routes.filter((r) => !r.missing).length,
  missingRoutes: routes.filter((r) => r.missing).length,
  protectedMarkers,
  routes
};
await mkdir(reportDir, { recursive: true });
await writeFile(join(reportDir, "export-parity.json"), JSON.stringify(report, null, 2) + "\n");
console.log("Export local — " + report.matchedRoutes + "/" + report.checkedRoutes +
  " routes présentes. Rapport dans reports/export-parity.json.");
console.log("Ce contrôle n'accède pas aux données client et ne modifie pas les fichiers.");
