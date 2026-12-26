// Read-only readiness audit of an explicitly supplied historical cPanel export.
// Never publishes, copies HTML, reads client folders, or guesses live server access.
import { lstat, readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve, relative, sep, join } from "node:path";
import { fileURLToPath } from "node:url";
import { alternatePaths } from "./live-probes.mjs";
import { productionRoutes } from "../src/content.mjs";

const reportDir=fileURLToPath(new URL("../reports/",import.meta.url));
const isInside=(root,target)=>{
  const r=relative(root,target);
  return !r.startsWith(".."+sep)&&r!==".."&&!r.startsWith(sep);
};
const blockedFile = Symbol("blocked");
async function regularFile(root,name,limit=1024*1024){
  const target=resolve(root,"."+name);
  if (!isInside(root,target)) return blockedFile;
  const segments=relative(root,target).split(sep);
  let current=root;
  for (let i=0;i<segments.length;i++){
    current=join(current,segments[i]);
    let st;try{st=await lstat(current);}catch(error){return error.code==="ENOENT" ? null : blockedFile;}
    if(st.isSymbolicLink())return blockedFile;
    if(i<segments.length-1&&!st.isDirectory())return blockedFile;
    if(i===segments.length-1&&(!st.isFile()||st.nlink!==1||st.size>limit))return blockedFile;
  }
  return readFile(target,"utf8");
}
function robotsDisallowAll(value){
  // Conservative: global Disallow: / always blocks deployment readiness.
  // Specific user-agent overrides require manual review, not auto-approval.
  return /^\s*Disallow\s*:\s*\/\s*(?:#.*)?$/im.test(value);
}
function htmlNoindex(value){
  for (const tag of value.match(/<meta\b[^>]*>/gi)||[]){
    if(!/\bname\s*=\s*["'](?:robots|googlebot|bingbot)["']/i.test(tag))continue;
    const match=tag.match(/\bcontent\s*=\s*["']([^"']+)["']/i);
    if(match&&/(?:^|[\s,])noindex(?:[\s,]|$)/i.test(match[1]))return true;
  }
  return false;
}
export async function inspectExport(root,routeList=productionRoutes){
  const resolved=resolve(root);
  let rootStat;try{rootStat=await lstat(resolved);}catch{throw Error("export folder missing");}
  if(!rootStat.isDirectory()||rootStat.isSymbolicLink())throw Error("export must be a real directory");
  const rows=[];
  for(const route of [...new Set(routeList)]){
    if(!/^\/[a-z0-9/_-]*$/i.test(route))throw Error("non-public route");
    const candidates = route === "/" ? ["/index.html"] : alternatePaths(route);
    const files = [];
    let blocked = false;
    for (const candidate of candidates) {
      const body = await regularFile(resolved, candidate);
      if (body === blockedFile) blocked = true;
      else if (body !== null) files.push({ candidate, body });
    }
    // Never guess which Apache alias would win during restoration.
    const ambiguous = files.length > 1;
    const selected = !blocked && !ambiguous ? files[0] : undefined;
    const body = selected?.body ?? "";
    const validHtml = /<html\b/i.test(body) && /<title(?:\s[^>]*)?>\s*[^<\s][^<]*<\/title\s*>/i.test(body);
    rows.push({
      route, present: files.length > 0, blocked, ambiguous,
      relativeFile: selected?.candidate ?? null, validHtml,
      noindex: validHtml && htmlNoindex(body)
    });
  }
  const robotsFile = await regularFile(resolved, "/robots.txt", 65536);
  const robots = typeof robotsFile === "string" ? robotsFile : null;
  const htaccessAvailable = typeof await regularFile(resolved, "/.htaccess", 65536) === "string";
  const errors=[];
  for(const row of rows){
    if(row.blocked)errors.push("blocked:"+row.route);
    if(row.ambiguous)errors.push("ambiguous:"+row.route);
    else if(!row.present)errors.push("missing:"+row.route);
    else if(!row.blocked&&!row.validHtml)errors.push("invalid-html:"+row.route);
    else if(row.noindex)errors.push("noindex:"+row.route);
  }
  if(robots===null)errors.push("robots-unverified");
  else if(robotsDisallowAll(robots))errors.push("robots-disallow-all");
  if(!htaccessAvailable)errors.push("htaccess-unverified");
  return {
    auditedAt:new Date().toISOString(),
    checkedRoutes:rows.length,missingRoutes:rows.filter(r=>!r.present).length,
    noindexRoutes:rows.filter(r=>r.noindex).length,
    robotsAvailable:robots!==null,robotsDisallowAll:robots!==null&&robotsDisallowAll(robots),
    htaccessAvailable,
    errors,rows,
    readyForManualReview:errors.length===0,
    liveVerified:false,productionModified:false,releaseApproved:false,
    privateFilesRead:false,rawHtmlExported:false,exportPathIncluded:false
  };
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(!process.argv[2]){console.error("Usage: npm run recovery:ready -- /chemin/vers/export-historique");process.exit(2);}
  try{
    const report=await inspectExport(process.argv[2]);
    await mkdir(reportDir,{recursive:true});
    await writeFile(join(reportDir,"recovery-ready.json"),JSON.stringify(report,null,2)+"\n");
    console.log("Audit hors ligne: "+(report.checkedRoutes-report.missingRoutes)+"/"+
      report.checkedRoutes+" pages présentes, "+report.noindexRoutes+" pages noindex, "+
      report.errors.length+" blocages.");
    console.log("Rapport: reports/recovery-ready.json. Aucune approbation de déploiement.");
    if(report.errors.length)process.exitCode=1;
  }catch(error){console.error("Export non validable: "+error.message);process.exitCode=2;}
}
