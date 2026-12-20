import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./export.mjs", import.meta.url));

test("reports the problem without printing a local note path or image URL", async (t) => {
  const cwd = await mkdtemp(join(tmpdir(), "local export "));
  t.after(() => rm(cwd, { force: true, recursive: true }));
  const file = join(cwd, "Client draft.md");

  for (const [source, hint] of [
    [null, /File not found/],
    [Buffer.from([0xff]), /UTF-8/],
    ["![Client](./client-logo.png)", /with-logo\.mjs/],
  ]) {
    if (source !== null) await writeFile(file, source);
    const result = spawnSync(process.execPath, [script, "--input", file], {
      cwd,
      encoding: "utf8",
    });
    assert.equal(result.status, 1);
    assert.equal(result.stdout, "");
    assert.match(result.stderr, hint);
    assert.ok(!result.stderr.includes(cwd));
    assert.doesNotMatch(result.stderr, /client|file:\/\//i);
    assert.deepEqual(await readdir(cwd), source === null ? [] : ["Client draft.md"]);
  }
});
