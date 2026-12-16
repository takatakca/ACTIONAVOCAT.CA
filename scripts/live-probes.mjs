// Pure helpers for public, non-authenticated site health probes.
export function alternatePaths(path) {
  if (path === "/" || !/^\/[A-Za-z0-9/_-]+$/.test(path)) return [];
  return [path + ".html", path.replace(/\/+$/, "") + "/index.html"];
}
export function safePath(path) {
  if (typeof path !== "string") return null;
  try {
    const decoded = decodeURIComponent(path);
    if (/^\/(?:home|root|var|usr|opt|etc|proc|srv)\//i.test(decoded)) return "[redacted-server-path]";
  } catch {
    return "[invalid-encoded-path]";
  }
  return path.length > 350 ? "[path-too-long]" : path;
}
export function failureDiagnosis(primary, probes) {
  if (primary.ok) return "healthy";
  if (primary.status !== 404) return "unexpected-response";
  if (probes?.[0]?.ok) return "extension-html-available-rewrite-suspected";
  if (probes?.[1]?.ok) return "directory-index-available-rewrite-suspected";
  return "not-found-in-public-candidates";
}

const publicPath = path => typeof path === "string" &&
  /^\/(?!\/)[A-Za-z0-9/_-]*?(?:\.html)?$/.test(path) &&
  !path.includes("//") &&
  !/^\/(?:admin|apps|api|login|logout|wp-admin|\.well-known)(?:\/|\.|$)/i.test(path);
const routeIdentity = path =>
  path.replace(/\/index\.html$/, "/").replace(/\.html$/, "").replace(/\/+$/, "") || "/";

// Follow only bounded redirects to equivalent public URLs on this exact origin.
// A redirect to a home page or another service is not proof of route recovery.
export async function probePublicRoute(path, {
  origin = "https://actionavocat.ca", fetchImpl = fetch, maxRedirects = 4
} = {}) {
  if (!publicPath(path)) return { status: null, ok: false, problem: "unsafe-path" };
  const identity = routeIdentity(path);
  let current = new URL(path, origin);
  const visited = new Set();
  try {
    for (let hops = 0; hops <= maxRedirects; hops++) {
      if (visited.has(current.href))
        return { status: null, ok: false, problem: "redirect-loop" };
      visited.add(current.href);
      const response = await fetchImpl(current.href, {
        method: "GET", redirect: "manual",
        headers: { "User-Agent": "ActionAvocat-ReadOnly-Monitor/3.0" },
        signal: AbortSignal.timeout(12000)
      });
      const status = response.status;
      if (response.url && response.url !== current.href)
        return { status, ok: false, problem: "unexpected-response-url" };
      if ([301, 302, 303, 307, 308].includes(status)) {
        const location = response.headers.get("location");
        let next;
        try { if (location) next = new URL(location, current); } catch {}
        if (!next || next.origin !== origin || next.username || next.password ||
            next.search || next.hash || !publicPath(next.pathname) ||
            routeIdentity(next.pathname) !== identity) {
          return { status, ok: false, problem: "redirect-target-rejected" };
        }
        if (hops === maxRedirects)
          return { status, ok: false, problem: "redirect-limit" };
        current = next;
        continue;
      }
      const html = /^text\/html(?:\s*;|$)/i.test(response.headers.get("content-type") || "");
      const body = html && status === 200 ? await response.text() : "";
      const ok = status === 200 && html && /<title(?:\s[^>]*)?>\s*[^<\s][^<]*<\/title\s*>/i.test(body);
      return { status, ok, finalPath: safePath(current.pathname), html };
    }
  } catch (error) {
    return { status: null, ok: false, problem: error.name || "NetworkError" };
  }
  return { status: null, ok: false, problem: "redirect-limit" };
}
