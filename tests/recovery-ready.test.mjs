import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm, unlink, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { inspectExport } from "../scripts/recovery-ready.mjs";
import { productionRoutes } from "../src/content.mjs";

const html='<html lang="fr"><head><title>Page originale</title></head><body>Texte historique</body></html>';
test("a full historical export may pass technical audit but never approves deployment",async()=>{
  const root=await mkdtemp(join(tmpdir(),"avocat-recovery-"));
  try{
    for(const path of productionRoutes){
      const file=join(root,(path==="/"?"/index.html":path+".html").slice(1));
      await mkdir(dirname(file),{recursive:true});
      await writeFile(file,html);
    }
    await writeFile(join(root,"robots.txt"),"User-agent: *\nDisallow:\n");
    await writeFile(join(root,".htaccess"),"# original apache configuration");
    let r=await inspectExport(root);
    assert.equal(r.checkedRoutes,productionRoutes.length);
    assert.equal(r.readyForManualReview,true);
    assert.equal(r.releaseApproved,false);
    assert.equal(r.liveVerified,false);
    assert.equal(r.rawHtmlExported,false);
    assert.ok(!JSON.stringify(r).includes(root));

    const absent=join(root,"service/droit-civil/mise-en-demeure.html");
    await unlink(absent);
    await symlink(join(root,"index.html"),absent);
    const blocked=join(root,"service/droit-civil.html");
    await writeFile(blocked,'<html><head><meta content="noindex,nofollow" name="robots"><title>Test</title></head></html>');
    await writeFile(join(root,"robots.txt"),"User-agent: *\nDisallow: /\n");
    r=await inspectExport(root);
    assert.equal(r.readyForManualReview,false);
    assert.equal(r.missingRoutes,1);
    assert.equal(r.noindexRoutes,1);
    assert.ok(r.errors.includes("robots-disallow-all"));
    assert.ok(r.errors.includes("missing:/service/droit-civil/mise-en-demeure"));
  }finally{await rm(root,{recursive:true,force:true});}
});
test("nonexistent root never returns a false positive",async()=>{
  await assert.rejects(inspectExport("/definitely-not-real-actionavocat-export"),/export folder missing/);
});
