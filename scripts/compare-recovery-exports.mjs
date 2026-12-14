// Offline comparison of two explicitly supplied, isolated public-document-root copies.
// Never reads private directories, prints source HTML, modifies either copy or uses the network.
import { lstat, realpath, open } from "node:fs/promises";
import { constants } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, relative, sep, join } from "node:path";
import { fileURLToPath } from "node:url";
import { productionRoutes } from "../src/content.mjs";
import { alternatePaths } from "./live-probes.mjs";

const maxBytes = 1024 * 1024;
const routes = [...new Set(productionRoutes)];
const inside = (root, target) => {
  const rel = relative(root, target);
  return rel === "" || (rel !== ".." && !rel.startsWith(".." + sep) && !rel.startsWith(sep));
};
async function rootDirectory(value) {
  if (typeof value !== "string" || !value) throw Error("Two isolated directories required");
  const path = resolve(value);
  const stat = await lstat(path);
  if (!stat.isDirectory() || stat.isSymbolicLink()) throw Error("Invalid snapshot directory");
  return realpath(path);
}
async function readCandidate(root, name) {
  // name derives exclusively from the fixed historical public route inventory.
  const parts = name.slice(1).split("/");
  let path = root;
  let handle;
  try {
    for (let i = 0; i < parts.length; i++) {
      path = join(path, parts[i]);
      const info = await lstat(path);
      if (info.isSymbolicLink()) return {file:name, state:"blocked"};
      if (i < parts.length - 1 && !info.isDirectory()) return {file:name, state:"blocked"};
      if (i === parts.length - 1 && (!info.isFile() || info.size > maxBytes || info.nlink !== 1)) return {file:name, state:"blocked"};
    }
    if ((await realpath(path)) !== path || !inside(root, path)) return {file:name, state:"blocked"};
    handle = await open(path, constants.O_RDONLY | (constants.O_NOFOLLOW || 0));
    const before = await handle.stat();
    if (!before.isFile() || before.nlink !== 1 || before.size > maxBytes) return {file:name, state:"blocked"};
    const buffer = Buffer.alloc(maxBytes + 1);
    let size = 0;
    while (size < buffer.length) {
      const {bytesRead} = await handle.read(buffer, size, buffer.length-size, size);
      if (!bytesRead) break;
      size += bytesRead;
    }
    const after = await handle.stat();
    if (size > maxBytes || before.size !== size || after.size !== before.size ||
        after.mtimeMs !== before.mtimeMs || after.ctimeMs !== before.ctimeMs)
      return {file:name, state:"blocked"};
    const bytes = buffer.subarray(0,size);
    const html = bytes.toString("utf8");
    const valid = /<html\b/i.test(html) && /<title(?:\s[^>]*)?>\s*[^<\s][^<]*<\/title\s*>/i.test(html);
    return {file:name, state:valid ? "html" : "invalid-html",
      hash:createHash("sha256").update(bytes).digest("hex")};
  } catch (err) {
    return {file:name, state:err?.code === "ENOENT" ? "missing" : "blocked"};
  } finally {
    if (handle) await handle.close();
  }
}
async function inspect(root) {
  const rows = new Map();
  for (const route of routes) {
    if (!/^\/[a-z0-9/_-]*$/i.test(route) || route.includes("//")) throw Error("Invalid historical public route");
    const names = route === "/" ? ["/index.html"] : alternatePaths(route);
    const entries = [];
    for (const name of names) entries.push(await readCandidate(root,name));
    const found = entries.filter(entry => entry.state === "html" || entry.state === "invalid-html");
    const state = entries.some(entry => entry.state === "blocked") ? "blocked" :
      found.length > 1 ? "ambiguous" : found.length === 0 ? "missing" : found[0].state;
    rows.set(route,{state, entries, hash:state==="html" ? found[0].hash : null});
  }
  const counts = new Map();
  for (const row of rows.values()) if (row.hash) counts.set(row.hash,(counts.get(row.hash)||0)+1);
  for (const row of rows.values()) row.duplicateContent = Boolean(row.hash && counts.get(row.hash)>1);
  return rows;
}
function publicSummary(row) {
  return {state:row.state, duplicateContent:row.duplicateContent,
    candidates:row.entries.map(({file,state})=>({file,state}))};
}
function decision(current, backup) {
  if (current.state === "blocked" || backup.state === "blocked") return "unsafe-or-unreadable-path-review";
  if (current.state === "ambiguous" || backup.state === "ambiguous") return "resolve-alias-conflict";
  if (backup.state !== "html") return backup.state === "missing" ? "historical-source-missing" : "historical-html-invalid";
  if (backup.duplicateContent) return "review-duplicate-backup-content";
  if (current.state === "missing") return "historical-file-available-review";
  if (current.state === "invalid-html") return "current-html-invalid-review";
  if (current.hash === backup.hash) return "same-bytes-review-routing-if-live-fails";
  return "different-bytes-manual-content-review";
}
export async function compareRecoveryExports(currentRoot, backupRoot) {
  const current = await rootDirectory(currentRoot);
  const backup = await rootDirectory(backupRoot);
  if (inside(current, backup) || inside(backup, current)) throw Error("Snapshot directories must be distinct and non-overlapping");
  const currentRows=await inspect(current), backupRows=await inspect(backup);
  const rows=routes.map(route=>{
    const a=currentRows.get(route), b=backupRows.get(route);
    return {route,current:publicSummary(a),backup:publicSummary(b),
      byteIdentical:a.hash&&b.hash ? a.hash===b.hash : null, nextStep:decision(a,b)};
  });
  const counts={};
  for(const row of rows) counts[row.nextStep]=(counts[row.nextStep]||0)+1;
  return {checkedAt:new Date().toISOString(),expectedRoutes:routes.length,
    counts,rows,readOnly:true,productionModified:false,sourceFilesCopied:false,
    rawHtmlExported:false,absolutePathsExported:false,hashesExported:false,
    backupProvenanceVerified:false,backupRestoreVerified:false,
    legalContentApproved:false,releaseApproved:false,liveVerified:false};
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.length !== 4) throw Error("Two snapshot directories required");
    const result=await compareRecoveryExports(process.argv[2],process.argv[3]);
    console.log(JSON.stringify(result,null,2));
    // The report is an inventory for human review, never a publication gate.
    if (result.rows.some(row=>row.nextStep!=="same-bytes-review-routing-if-live-fails" &&
        row.nextStep!=="historical-file-available-review" &&
        row.nextStep!=="different-bytes-manual-content-review")) process.exitCode=1;
  } catch {
    console.error("Comparaison impossible. Fournir deux copies locales publiques, isolées et distinctes.");
    process.exitCode=2;
  }
}
