// Compare exact bytes on the LIVE public website with the local GitHub build.
// Read-only. Never queries private/admin URLs, uploads files, or stores HTML bodies.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const origin = "https://actionavocat.ca";
const dir = fileURLToPath(new URL("../dist/", import.meta.url));
const reports = fileURLToPath(new URL("../reports/", import.meta.url));
const targets = [
  {route:"/",file:"index.html",kind:"html"},
  {route:"/service/droit-civil",file:"service/droit-civil.html",kind:"html"},
  {route:"/service/droit-affaires",file:"service/droit-affaires.html",kind:"html"},
  {route:"/service/litige-assurance",file:"service/litige-assurance.html",kind:"html"},
  {route:"/contact",file:"contact.html",kind:"html"},
  {route:"/assets/style.css",file:"assets/style.css",kind:"asset"},
  {route:"/assets/app.js",file:"assets/app.js",kind:"asset"}
];
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
export function metaRobots(html) {
  // Inspect only meta tags; attribute order does not matter.
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    if (!/\bname\s*=\s*["']robots["']/i.test(tag)) continue;
    const content=tag.match(/\bcontent\s*=\s*["']([^"']+)["']/i);
    if(content) return content[1].toLowerCase();
  }
  return "not-declared";
}

export function xRobotsNoindex(value) {
  return typeof value === "string" && /(?:^|[\s,:])noindex(?:$|[\s,;])/i.test(value);
}

export function comparison(localBytes, servedBytes, status, originMatches) {
  return { matches: status === 200 && originMatches && hash(localBytes) === hash(servedBytes),
    localSha256: hash(localBytes),
    servedSha256: status === 200 && originMatches ? hash(servedBytes) : null };
}
// Separate sample parity, commit identity and release readiness. A few
// matching resources cannot prove a deployment, especially without a SHA.
export function evaluateEvidence(rows, optional, localBuildSha) {
  const byRoute = new Map(rows.map(row => [row.route, row]));
  const sampleComplete = rows.length === targets.length &&
    targets.every(target => {
      const row = byRoute.get(target.route);
      return row?.kind === target.kind && row.httpStatus === 200 && row.sameOrigin === true;
    });
  const matched = rows.filter(row => row.exactByteMatch === true).length;
  const sampleMatchesReference = sampleComplete && matched === targets.length;
  const robots = optional.find(row => row.route === "/robots.txt");
  const manifest = optional.find(row => row.route === "/release-manifest.json");
  const validOptional = row => row?.httpStatus === 200 && row.sameOrigin === true;
  const servedManifestMatchesReference = /^[a-f0-9]{40}$/.test(localBuildSha || "") &&
    validOptional(manifest) && manifest.buildSha === localBuildSha;
  const criticalLiveSeoBlocked = rows.some(row =>
    xRobotsNoindex(row.metaRobots) || row.xRobotsTagNoindex === true) ||
    robots?.disallowAll === true || manifest?.indexable === false;
  const seoEvidenceComplete = targets.filter(target => target.kind === "html").every(target => {
    const row = byRoute.get(target.route);
    return row?.httpStatus === 200 && row.sameOrigin === true &&
      typeof row.metaRobots === "string" && typeof row.xRobotsTagNoindex === "boolean";
  }) && validOptional(robots) && typeof robots.disallowAll === "boolean" &&
    validOptional(manifest) && typeof manifest.indexable === "boolean";
  return {
    matched, checked: rows.length, sampleComplete, sampleMatchesReference,
    servedManifestMatchesReference: Boolean(servedManifestMatchesReference),
    productionVersionConfirmed: sampleMatchesReference && Boolean(servedManifestMatchesReference),
    // Sampling cannot establish the deployment mechanism or full route parity.
    productionDeployProven: false,
    evidenceStrength: sampleMatchesReference ? "complete-sampled-build-bytes" :
      matched > 0 ? "partial-sampled-build-bytes" : "unconfirmed",
    criticalLiveSeoBlocked, seoEvidenceComplete: Boolean(seoEvidenceComplete)
  };
}
if (process.argv[1] && fileURLToPath(import.meta.url) ===
    (await import("node:path")).resolve(process.argv[1])) {
  const rows = [];
  for (const target of targets) {
    const local = await readFile(join(dir,target.file));
    try {
      const response = await fetch(origin + target.route, {
        method:"GET", redirect:"manual",
        headers:{"User-Agent":"ActionAvocat-LiveFingerprint/1.0"},
        signal: AbortSignal.timeout(12000)
      });
      const final = new URL(response.url);
      const sameOrigin = final.origin === origin;
      const bytes = sameOrigin && response.status === 200 ? Buffer.from(await response.arrayBuffer()) : Buffer.alloc(0);
      const check = comparison(local,bytes,response.status,sameOrigin);
      const item = {
        route:target.route,kind:target.kind,httpStatus:response.status,
        sameOrigin,exactByteMatch:check.matches,
        localSha256:check.localSha256,servedSha256:check.servedSha256
      };
      if (target.kind === "html" && sameOrigin && response.status === 200) {
        item.metaRobots = metaRobots(bytes.toString("utf8"));
        item.xRobotsTagNoindex = xRobotsNoindex(response.headers.get("x-robots-tag"));
      }
      rows.push(item);
      console.log((item.exactByteMatch?"MATCH ":"DIFF  ")+item.httpStatus+" "+item.route);
    } catch(error) {
      rows.push({route:target.route,kind:target.kind,
        httpStatus:null,exactByteMatch:false,error:error.name||"NetworkError"});
      console.log("ERROR "+target.route+" "+(error.name||"NetworkError"));
    }
  }
  const optional = [];
  for (const route of ["/robots.txt","/release-manifest.json"]) {
    try {
      const response = await fetch(origin+route, {
        method:"GET",redirect:"manual",signal:AbortSignal.timeout(12000),
        headers:{"User-Agent":"ActionAvocat-LiveFingerprint/1.0"}
      });
      const sameOrigin = new URL(response.url).origin === origin;
      const row={route,httpStatus:response.status,sameOrigin};
      if(sameOrigin && response.status === 200) {
        const body=await response.text();
        if(route==="/robots.txt")row.disallowAll=/^\s*Disallow:\s*\/\s*$/im.test(body);
        if(route==="/release-manifest.json") {
          try {
            const parsed=JSON.parse(body);
            row.buildSha=/^[a-f0-9]{40}$/.test(parsed.sourceSha||"")?
              parsed.sourceSha:null;
            row.buildSource=parsed.sourceSha==="local"?"local-build":row.buildSha?"commit-pinned":"unknown";
            row.indexable=typeof parsed.indexable==="boolean"?parsed.indexable:null;
          } catch {row.validJson=false;}
        }
      }
      optional.push(row);
    } catch(error){optional.push({route,error:error.name||"NetworkError"});}
  }
  const localBuildSha = process.env.GITHUB_SHA || "local";
  const output = {
    inspectedAt: new Date().toISOString(), origin, localBuildSha,
    httpReadOnly: true, productionModified: false,
    rows, optional, ...evaluateEvidence(rows, optional, localBuildSha)
  };
  if (output.criticalLiveSeoBlocked) console.error(
    "CRITICAL LIVE SEO: published website has noindex or crawler blocking; do not treat fingerprint success as site health.");
  if (!output.seoEvidenceComplete) console.error(
    "LIVE SEO EVIDENCE INCOMPLETE: one or more required public responses are unverified.");
  await mkdir(reports,{recursive:true});
  await writeFile(join(reports,"live-fingerprint.json"),
    JSON.stringify(output,null,2)+"\n");
  console.log("LIVE exact byte matches: "+output.matched+"/"+output.checked+
    " ; evidence: "+output.evidenceStrength);
  console.log("Output: reports/live-fingerprint.json (no HTML bodies or credentials).");
  if (process.env.FAIL_ON_LIVE_SEO==="true" && (output.criticalLiveSeoBlocked || !output.seoEvidenceComplete)) process.exitCode=1;
}
