import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const BIN_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../bin/app-router-audit.js",
);

const tempDirs: string[] = [];

function createTempProject(files: Record<string, string>): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-router-audit-cli-"));
  tempDirs.push(dir);
  for (const [relPath, content] of Object.entries(files)) {
    const full = path.join(dir, relPath);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, "utf8");
  }
  return dir;
}

function runBin(args: string[]) {
  return spawnSync(process.execPath, [BIN_PATH, ...args], {
    encoding: "utf8",
  });
}

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop()!, { recursive: true, force: true });
  }
});

describe("CLI", () => {
  it("supports --help, --version, and --list-rules", () => {
    const help = runBin(["--help"]);
    assert.equal(help.status, 0);
    assert.match(help.stdout, /Usage: app-router-audit/);

    const version = runBin(["--version"]);
    assert.equal(version.status, 0);
    assert.match(version.stdout.trim(), /^\d+\.\d+\.\d+$/);

    const rules = runBin(["--list-rules"]);
    assert.equal(rules.status, 0);
    assert.match(rules.stdout, /client-server-only-import/);
  });

  it("outputs valid JSON and GitHub annotations and respects --fail-on", () => {
    const dir = createTempProject({
      "app/page.tsx": "export default function Page() { return <img src='/x.png' alt='x' />; }\n",
    });

    const jsonPass = runBin([dir, "--format", "json"]);
    assert.equal(jsonPass.status, 0);
    const parsed = JSON.parse(jsonPass.stdout) as {
      passed: boolean;
      summary: { warnings: number };
      findings: Array<{ ruleId: string }>;
    };
    assert.equal(parsed.passed, true);
    assert.equal(parsed.summary.warnings, 1);
    assert.ok(parsed.findings.some((f) => f.ruleId === "route-img-element"));

    const warnFail = runBin([dir, "--fail-on", "warn", "--format", "github"]);
    assert.equal(warnFail.status, 1);
    assert.match(warnFail.stdout, /^::warning file=app\/page\.tsx,/m);

    const filtered = runBin([dir, "--rule", "route-and-page-conflict", "--fail-on", "info"]);
    assert.equal(filtered.status, 0);
  });

  it("returns exit code 2 for missing directory or invalid flag", () => {
    const missing = runBin(["./definitely-does-not-exist-xyz-123"]);
    assert.equal(missing.status, 2);

    const badFlag = runBin(["--nope"]);
    assert.equal(badFlag.status, 2);
  });
});
