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
