import test from "node:test";
import assert from "node:assert/strict";
import { comparison, metaRobots, xRobotsNoindex } from "../scripts/live-fingerprint.mjs";

test("fingerprint requires exact bytes and expected origin/status",()=>{
  const x=Buffer.from("page");
  assert.equal(comparison(x,Buffer.from("page"),200,true).matches,true);
  assert.equal(comparison(x,Buffer.from("Page"),200,true).matches,false);
  assert.equal(comparison(x,x,404,true).matches,false);
  assert.equal(comparison(x,x,200,false).matches,false);
  assert.match(comparison(x,x,200,true).servedSha256,/^[0-9a-f]{64}$/);
});
test("robots detection handles order and missing meta",()=>{
  assert.equal(metaRobots('<meta name="robots" content="noindex,nofollow,noarchive">'),
    "noindex,nofollow,noarchive");
  assert.equal(metaRobots('<meta content="index,follow" name="robots">'),
    "index,follow");
  assert.equal(metaRobots('<title>Test</title>'),"not-declared");
});

test("X-Robots-Tag noindex blocks LIVE even if HTML has no meta tag",()=>{
  assert.equal(xRobotsNoindex("noindex, nofollow"),true);
  assert.equal(xRobotsNoindex("googlebot: noindex"),true);
  assert.equal(xRobotsNoindex("index,follow"),false);
  assert.equal(xRobotsNoindex(null),false);
});
