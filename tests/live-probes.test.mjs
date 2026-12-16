import test from "node:test";
import assert from "node:assert/strict";
import { alternatePaths, safePath, failureDiagnosis, probePublicRoute } from "../scripts/live-probes.mjs";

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

const origin = "https://actionavocat.ca";
const route = "/service/droit-civil/mise-en-demeure";
const okHtml = () => new Response("<html><title>Guide historique</title></html>", {
  status: 200, headers: { "content-type": "text/html; charset=UTF-8" }
});
const redirect = location => new Response(null, { status: 302, headers: { location } });

test("probe rejects redirects outside the exact public route before requesting them", async () => {
  for (const target of ["/", "/contact", "/admin", "/apps", "/api", "/login",
    "https://example.invalid/", "/service/droit-civil/mise-en-demeure?secret=fixture"]) {
    const calls = [];
    const result = await probePublicRoute(route, { fetchImpl: async (url, options) => {
      calls.push(url);
      assert.equal(options.redirect, "manual");
      return redirect(target);
    }});
    assert.deepEqual(calls, [origin + route]);
    assert.equal(result.ok, false);
    assert.equal(result.problem, "redirect-target-rejected");
    assert.ok(!JSON.stringify(result).includes("secret=fixture"));
  }
});

test("probe accepts equivalent HTML aliases and rejects redirect loops", async () => {
  const calls = [];
  const result = await probePublicRoute(route, { fetchImpl: async url => {
    calls.push(url);
    return calls.length === 1 ? redirect(route + ".html") : okHtml();
  }});
  assert.deepEqual(calls, [origin + route, origin + route + ".html"]);
  assert.equal(result.ok, true);
  assert.equal(result.finalPath, route + ".html");
  const loop = await probePublicRoute(route, { fetchImpl: async () => redirect(route) });
  assert.equal(loop.ok, false);
  assert.equal(loop.problem, "redirect-loop");
});

test("probe requires a genuine HTTP 200 HTML page with a nonempty title", async () => {
  const make = (status, type, body) => new Response(body, {
    status, headers: { "content-type": type }
  });
  for (const response of [
    make(201, "text/html", "<title>Created</title>"),
    make(200, "text/plain", "<title>Guide</title>"),
    make(200, "text/html", "<title>   </title>"),
    make(404, "text/html", "<title>Missing</title>")
  ]) {
    const result = await probePublicRoute(route, { fetchImpl: async () => response });
    assert.equal(result.ok, false);
  }
  const unsafe = await probePublicRoute("/admin.html", { fetchImpl: async () => {
    throw new Error("must not call fetch");
  }});
  assert.equal(unsafe.problem, "unsafe-path");
});
