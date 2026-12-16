import test from "node:test";
import assert from "node:assert/strict";
import { comparison, metaRobots, xRobotsNoindex, evaluateEvidence } from "../scripts/live-fingerprint.mjs";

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

const referenceSha = "a".repeat(40);
function fixture() {
  const html = ["/", "/service/droit-civil", "/service/droit-affaires",
    "/service/litige-assurance", "/contact"].map(route => ({
      route, kind: "html", httpStatus: 200, sameOrigin: true, exactByteMatch: true,
      metaRobots: "not-declared", xRobotsTagNoindex: false
    }));
  const assets = ["/assets/style.css", "/assets/app.js"].map(route => ({
    route, kind: "asset", httpStatus: 200, sameOrigin: true, exactByteMatch: true
  }));
  return {rows: [...html, ...assets], optional: [
    {route: "/robots.txt", httpStatus: 200, sameOrigin: true, disallowAll: false},
    {route: "/release-manifest.json", httpStatus: 200, sameOrigin: true, buildSha: referenceSha, indexable: true}
  ]};
}
test("partial sampled byte matches cannot prove version or deployment", () => {
  const {rows, optional} = fixture();
  rows.slice(3).forEach(row => {row.exactByteMatch = false;});
  const r = evaluateEvidence(rows, optional, referenceSha);
  assert.equal(r.matched, 3);
  assert.equal(r.sampleMatchesReference, false);
  assert.equal(r.productionVersionConfirmed, false);
  assert.equal(r.productionDeployProven, false);
});
test("all sampled bytes are not a pinned version without an exact manifest SHA", () => {
  const {rows, optional} = fixture();
  optional[1].buildSha = null;
  let r = evaluateEvidence(rows, optional, referenceSha);
  assert.equal(r.sampleMatchesReference, true);
  assert.equal(r.productionVersionConfirmed, false);
  optional[1].buildSha = referenceSha;
  r = evaluateEvidence(rows, optional, referenceSha);
  assert.equal(r.productionVersionConfirmed, true);
  assert.equal(r.productionDeployProven, false);
  assert.equal(r.criticalLiveSeoBlocked, false);
  assert.equal(r.seoEvidenceComplete, true);
});
test("SEO missing evidence cannot be treated as healthy, and blocking signals persist", () => {
  const {rows, optional} = fixture();
  rows[0].metaRobots = "noindex,nofollow,noarchive";
  optional[1].indexable = false;
  assert.equal(evaluateEvidence(rows, optional, referenceSha).criticalLiveSeoBlocked, true);
  rows[0].metaRobots = "not-declared";
  optional[1].indexable = null;
  optional[0].httpStatus = 503;
  const r = evaluateEvidence(rows, optional, referenceSha);
  assert.equal(r.seoEvidenceComplete, false);
  assert.equal(r.criticalLiveSeoBlocked, false);
});
