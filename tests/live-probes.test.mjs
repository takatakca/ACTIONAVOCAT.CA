import test from "node:test";
import assert from "node:assert/strict";
import { alternatePaths, safePath, failureDiagnosis } from "../scripts/live-probes.mjs";

test("public diagnostic probes use only explicit paths", () => {
  assert.deepEqual(alternatePaths("/"), []);
  assert.deepEqual(alternatePaths("/service/droit-civil/mise-en-demeure"), [
    "/service/droit-civil/mise-en-demeure.html",
    "/service/droit-civil/mise-en-demeure/index.html"
  ]);
  assert.deepEqual(alternatePaths("/contact"), ["/contact.html", "/contact/index.html"]);
  assert.deepEqual(alternatePaths("/api/login?token=secret"), []);
  assert.deepEqual(alternatePaths("/foo.bar"), []);
  assert.deepEqual(alternatePaths("/../admin"), []);
});
test("public reports redact internal server paths", () => {
  assert.equal(safePath("/home/example/public_html/missing"), "[redacted-server-path]");
  assert.equal(safePath("/%68ome/example/public_html"), "[redacted-server-path]");
  assert.equal(safePath("/service/droit-civil"), "/service/droit-civil");
});
test("diagnosis distinguishes rewrite from missing pages", () => {
  const missing = { status: 404, ok: false };
  assert.equal(failureDiagnosis({ ok: true }, []), "healthy");
  assert.equal(failureDiagnosis(missing, [{ ok: true }]), "extension-html-available-rewrite-suspected");
  assert.equal(failureDiagnosis(missing, [{ ok: false }, { ok: true }]), "directory-index-available-rewrite-suspected");
  assert.equal(failureDiagnosis(missing, [{ ok: false }, { ok: false }]), "not-found-in-public-candidates");
  assert.equal(failureDiagnosis({ status: 503, ok: false }, []), "unexpected-response");
});
