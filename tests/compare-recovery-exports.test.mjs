import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, rm, symlink, link } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { compareRecoveryExports } from "../scripts/compare-recovery-exports.mjs";
import { productionRoutes } from "../src/content.mjs";
const civil="/service/droit-civil/mise-en-demeure", services="/services";
const html=(title,body=title)=>"<html><head><title>"+title+"</title></head><body>"+body+"</body></html>";
const fileFor=route=>route==="/"?"index.html":route.slice(1)+".html";
async function put(root,file,body){
  const path=join(root,file);
  await mkdir(dirname(path),{recursive:true});
  await writeFile(path,body);
  return path;
}
async function fixture(fn){
  const base=await mkdtemp(join(tmpdir(),"actionavocat-paired-"));
  const current=join(base,"current"), backup=join(base,"backup");
  await mkdir(current);await mkdir(backup);
  try{await fn({base,current,backup});}finally{await rm(base,{recursive:true,force:true});}
}
const row=(result,route)=>result.rows.find(x=>x.route===route);
test("paired export distinguishes backup-only, equal, different and missing historical pages",async()=>fixture(async({base,current,backup})=>{
  await put(current,fileFor("/"),html("Accueil"));
  await put(backup,fileFor("/"),html("Accueil"));
  await put(current,fileFor(services),html("Version actuelle"));
  await put(backup,fileFor(services),html("Version historique"));
  const restored=html("Mise en demeure","TEXTE_FICTIF_A_NE_PAS_EXPORTER");
  const path=await put(backup,fileFor(civil),restored);
  const result=await compareRecoveryExports(current,backup);
  assert.equal(result.expectedRoutes,productionRoutes.length);
  assert.equal(row(result,civil).nextStep,"historical-file-available-review");
  assert.equal(row(result,"/").byteIdentical,true);
  assert.equal(row(result,services).nextStep,"different-bytes-manual-content-review");
  assert.equal(row(result,"/contact").nextStep,"historical-source-missing");
  assert.equal(await readFile(path,"utf8"),restored);
  assert.equal(result.releaseApproved,false);
  assert.equal(result.backupRestoreVerified,false);
  assert.equal(result.liveVerified,false);
  assert.ok(!JSON.stringify(result).includes(base));
  assert.ok(!JSON.stringify(result).includes("TEXTE_FICTIF"));
}));
test("ambiguous aliases, invalid HTML and duplicate backup content need review",async()=>fixture(async({current,backup})=>{
  await put(backup,fileFor(civil),html("Article"));
  await put(backup,civil.slice(1)+"/index.html",html("Alternative"));
  await put(backup,fileFor(services),"<html><title> </title></html>");
  await put(backup,fileFor("/"),html("Placeholder"));
  await put(backup,fileFor("/contact"),html("Placeholder"));
  const r=await compareRecoveryExports(current,backup);
  assert.equal(row(r,civil).nextStep,"resolve-alias-conflict");
  assert.equal(row(r,services).nextStep,"historical-html-invalid");
  assert.equal(row(r,"/").nextStep,"review-duplicate-backup-content");
  assert.equal(row(r,"/contact").backup.duplicateContent,true);
}));
test("symlinks, hardlinks and oversized files never become restoration candidates",async()=>fixture(async({base,current,backup})=>{
  const privateFile=await put(base,"private.html",html("Private"));
  await mkdir(join(backup,"service"));
  await symlink(base,join(backup,"service/droit-civil"),"dir");
  await link(privateFile,join(backup,"services.html"));
  await put(backup,"contact.html","x".repeat(1024*1024+1));
  const r=await compareRecoveryExports(current,backup);
  for(const route of [civil,services,"/contact"]) assert.equal(row(r,route).nextStep,"unsafe-or-unreadable-path-review");
  assert.ok(!JSON.stringify(r).includes("private.html"));
}));
test("same or nested snapshot roots are refused",async()=>fixture(async({current,backup})=>{
  await assert.rejects(compareRecoveryExports(current,current),/distinct/);
  await mkdir(join(current,"nested"));
  await assert.rejects(compareRecoveryExports(current,join(current,"nested")),/distinct/);
  await assert.rejects(compareRecoveryExports(join(backup,"absent"),backup));
}));
