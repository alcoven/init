import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { deriveProjectName, scaffoldProject, VERSION } from "../lib/scaffold.mjs";

const PKG_ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const BIN_PATH = join(PKG_ROOT, "bin", "alcoven-init.mjs");

const EXPECTED_FILES = [
  "overview.md",
  "AGENTS.md",
  "CLAUDE.md",
  "decisions/README.md",
  "tasks/README.md",
  "skills/README.md",
];

function withTempDir(prefix, fn) {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("scaffoldProject", () => {
  it("creates all 6 files in a fresh directory with the project name injected", () => {
    withTempDir("alcoven-init-fresh-", (dir) => {
      const result = scaffoldProject({
        dir,
        name: "Payments API",
        date: "2026-12-18",
      });

      assert.equal(result.projectName, "Payments API");
      assert.deepEqual(result.created, EXPECTED_FILES);
      assert.deepEqual(result.overwritten, []);
      assert.deepEqual(result.skipped, []);

      for (const rel of EXPECTED_FILES) {
        const full = join(dir, rel);
        assert.equal(existsSync(full), true, `Expected ${rel} to exist`);
        const content = readFileSync(full, "utf8");
        assert.match(content, /Payments API/, `Expected project name in ${rel}`);
      }

      const claudeMd = readFileSync(join(dir, "CLAUDE.md"), "utf8");
      assert.equal(claudeMd.startsWith("@AGENTS.md\n"), true);
    });
  });

  it("derives a readable project name from the directory name when --name is omitted", () => {
    assert.equal(deriveProjectName("/tmp/billing-portal_v2"), "Billing Portal V2");
    assert.equal(deriveProjectName("/tmp/ignored", "  Custom Name  "), "Custom Name");
  });

  it("preserves existing edits and reports skipped files when re-run without --force", () => {
    withTempDir("alcoven-init-skip-", (dir) => {
      scaffoldProject({ dir, name: "Initial Name", date: "2026-12-18" });

      const customOverview = "# Custom Overview\n\nDo not overwrite me.\n";
      writeFileSync(join(dir, "overview.md"), customOverview, "utf8");

      const second = scaffoldProject({ dir, name: "New Name", force: false, date: "2026-12-18" });

      assert.deepEqual(second.created, []);
      assert.deepEqual(second.overwritten, []);
      assert.deepEqual(second.skipped, EXPECTED_FILES);
      assert.equal(readFileSync(join(dir, "overview.md"), "utf8"), customOverview);
    });
  });

  it("overwrites existing files cleanly when --force is true", () => {
    withTempDir("alcoven-init-force-", (dir) => {
      scaffoldProject({ dir, name: "Initial Name", date: "2026-12-18" });
      writeFileSync(join(dir, "overview.md"), "Old draft\n", "utf8");

      const forced = scaffoldProject({ dir, name: "Updated Name", force: true, date: "2026-12-18" });

      assert.deepEqual(forced.created, []);
      assert.deepEqual(forced.overwritten, EXPECTED_FILES);
      assert.deepEqual(forced.skipped, []);

      const overview = readFileSync(join(dir, "overview.md"), "utf8");
      assert.match(overview, /^# Updated Name/m);
      assert.doesNotMatch(overview, /Old draft/);
    });
  });

  it("throws if target path exists and is a regular file", () => {
    withTempDir("alcoven-init-file-", (dir) => {
      const filePath = join(dir, "not-a-dir");
      writeFileSync(filePath, "hello", "utf8");
      assert.throws(() => scaffoldProject({ dir: filePath }), /not a directory/i);
    });
  });
});

describe("CLI bin/alcoven-init.mjs", () => {
  it("prints help for --help", () => {
    const out = execFileSync(process.execPath, [BIN_PATH, "--help"], { encoding: "utf8" });
    assert.match(out, /Usage: alcoven-init/);
    assert.match(out, /--name/);
    assert.match(out, /--dir/);
    assert.match(out, /--force/);
  });

  it("prints package version for --version", () => {
    const out = execFileSync(process.execPath, [BIN_PATH, "--version"], { encoding: "utf8" });
    assert.equal(out.trim(), VERSION);
  });

  it("scaffolds a real directory via CLI and prints next steps", () => {
    withTempDir("alcoven-init-cli-", (base) => {
      const target = join(base, "my-service");
      const out = execFileSync(
        process.execPath,
        [BIN_PATH, "--dir", target, "--name", "Search Service"],
        { encoding: "utf8" }
      );

      assert.match(out, /Search Service/);
      assert.match(out, /CLAUDE\.md/);
      assert.match(out, /npx skills add alcoven\/skills --skill product-coach/);
      assert.match(out, /https:\/\/app\.alcoven\.co\/ai/);
      assert.match(out, /claude mcp add --scope user --transport http alcoven https:\/\/app\.alcoven\.co\/mcp/);

      for (const rel of EXPECTED_FILES) {
        assert.equal(existsSync(join(target, rel)), true, `CLI should create ${rel}`);
      }
      assert.equal(readFileSync(join(target, "CLAUDE.md"), "utf8").startsWith("@AGENTS.md\n"), true);

      // Re-run without --force reports skipped
      const rerun = execFileSync(
        process.execPath,
        [BIN_PATH, "--dir", target, "--name", "Different Name"],
        { encoding: "utf8" }
      );
      assert.match(rerun, /Skipped/);
      assert.match(readFileSync(join(target, "overview.md"), "utf8"), /# Search Service/);

      // Re-run with --force overwrites
      const forced = execFileSync(
        process.execPath,
        [BIN_PATH, "--dir", target, "--name", "Different Name", "--force"],
        { encoding: "utf8" }
      );
      assert.match(forced, /Overwritten/);
      assert.match(readFileSync(join(target, "overview.md"), "utf8"), /# Different Name/);
    });
  });

  it("exits non-zero on unknown flag", () => {
    assert.throws(
      () => execFileSync(process.execPath, [BIN_PATH, "--not-a-flag"], { encoding: "utf8", stdio: "pipe" }),
      (err) => err.status === 1 && /Unknown argument/.test(String(err.stderr))
    );
  });
});
