import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, copyFile, writeFile, readFile, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const project = fileURLToPath(new URL("../", import.meta.url));
test("local export audit identifies HTML files without reading private paths", async () => {
  const temp = await mkdtemp(join(tmpdir(), "actionavocat-export-"));
  try {
    await mkdir(join(temp, "service/droit-civil"), { recursive: true });
    await mkdir(join(temp, "admin"));
    await writeFile(join(temp, "admin/index.html"), "<html>PRIVATE FIXTURE</html>");
    await symlink(join(temp, "admin"), join(temp, "service/droit-civil/recouvrement-de-creances"), "dir");
    await mkdir(join(temp, "services.html"));
    await writeFile(join(temp, "index.html"), "<html>PUBLIC</html>");
    await writeFile(join(temp, "service/droit-civil.html"), "<html>PUBLIC</html>");
    await writeFile(join(temp, ".htaccess"), "# test");
    await symlink(join(temp, "index.html"), join(temp, "service/droit-civil/mise-en-demeure.html"));
    // Run the CLI in an isolated project so fixtures cannot replace a real cPanel report.
    const sandbox = join(temp, "project");
    for (const file of ["scripts/audit-export.mjs", "src/content.mjs"]) {
      const target = join(sandbox, file);
      await mkdir(dirname(target), { recursive: true });
      await copyFile(join(project, file), target);
    }
    const run = spawnSync(process.execPath, ["scripts/audit-export.mjs", temp], {
      cwd: sandbox, encoding: "utf8"
    });
    assert.equal(run.status, 0, run.stderr);
    const report = JSON.parse(await readFile(join(sandbox, "reports/export-parity.json"), "utf8"));
    assert.ok(report.matchedRoutes >= 2);
    assert.equal(report.sourceFilesCopied, false);
    assert.equal(report.exportLocationIncluded, false);
    assert.equal(report.routes.find(x => x.route === "/").missing, false);
    assert.equal(report.routes.find(x => x.route === "/service/droit-civil").missing, false);
    assert.equal(report.routes.find(x => x.route === "/service/droit-civil/mise-en-demeure").missing, true);
    assert.equal(report.routes.find(x => x.route === "/service/droit-civil/recouvrement-de-creances").missing, true, "an ancestor symlink into a protected directory must not count as a public file");
    assert.equal(report.protectedMarkers.find(x => x.path === "/.htaccess").exists, true);
    assert.equal(report.protectedMarkers.find(x => x.path === "/apps").exists, false);
    assert.equal(report.routes.find(x => x.route === "/services").missing, true, "a directory named services.html is not a public page");
    assert.equal(report.protectedMarkers.find(x => x.path === "/admin").exists, true);
    assert.ok(!JSON.stringify(report).includes(temp));
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});
test("export audit requires an explicit source folder", () => {
  const result = spawnSync(process.execPath, ["scripts/audit-export.mjs"], { cwd: project, encoding: "utf8" });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /Usage:/);
});
