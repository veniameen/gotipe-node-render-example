import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { inspectCell, Unsupported } from "./check.mjs";

const fees = readFileSync(new URL("./fees.md", import.meta.url), "utf8");
const plain = "| Activity | Fee |\n| --- | --- |\n| Visit | 240 |\n";

test("equal prices in distinct tables have different formatting costs", async () => {
  assert.deepEqual(await inspectCell(fees, 1, 1, 2), { intendedLine: 7, changed: [7], exact: true });
  assert.deepEqual(await inspectCell(fees, 2, 1, 2), { intendedLine: 14, changed: [12, 13, 14, 15], exact: false });
  assert.deepEqual(await inspectCell(fees, 1, 2, 2), { intendedLine: 8, changed: [8], exact: true });
});

test("mapped digits stay local after a BOM, front matter, CRLF and composed text", async () => {
  const text = ("\uFEFF---\nid: 009\n---\n\n# 😀 Москва\n\n" +
    plain.replace("Visit", "cafe\u0301").replace("240", "009")).replaceAll("\n", "\r\n");
  assert.deepEqual(await inspectCell(text, 1, 1, 2), { intendedLine: 9, changed: [9], exact: true });
});

test("escaped bars, repeated prices, nested blocks and a fenced table cannot redirect an edit", async () => {
  const text = "```md\n" + plain + "```\n\n> - One\n>   - Two\n\n" +
    plain.replace("Visit", "Visit \\| Map") + "| Hotel | 240 |";
  const result = await inspectCell(text, 1, 2, 2);
  assert.equal(result.intendedLine, 13);
  assert.ok(result.changed.includes(13));
  await assert.rejects(inspectCell(text, 2, 1, 2), Unsupported);
});

test("an extra space on the selected line is still an extra change", async () => {
  assert.deepEqual(await inspectCell(plain.replace("240", "240  "), 1, 1, 2),
    { intendedLine: 3, changed: [3], exact: false });
});

test("reject headers, absent positions, formatted numbers and entity spellings", async () => {
  for (const indexes of [[1, 0, 2], [1, 1, 0], [1, 2, 2], [1, 1, 3], [1, 1.5, 2]]) {
    await assert.rejects(inspectCell(plain, ...indexes), Unsupported);
  }
  for (const value of ["**240**", "2&#52;0", "[240](local)", "", "240.50", "-1"]) {
    await assert.rejects(inspectCell(plain.replace("240", value), 1, 1, 2), Unsupported);
  }
});

test("command changes no files and does not print private text or paths", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "table-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const cli = join(import.meta.dirname, "run.mjs");
  const file = join(dir, "PRIVATE PRICE.md");
  const run = (status, args, entry = cli) => {
    const r = spawnSync(process.execPath, [entry, ...args], { encoding: "utf8", timeout: 5000 });
    assert.equal(r.status, status);
    assert.doesNotMatch(r.stdout + r.stderr, /PRIVATE|SECRET|240|\/Users\/|\/home\//);
    return r;
  };
  assert.match(run(0, ["--help"]).stdout, /Exit 1/);
  run(2, [file, "1", "1", "2"]);
  const source = fees.replace("Cost estimate", "SECRET");
  writeFileSync(file, source);
  assert.match(run(0, [file, "1", "1", "2"]).stdout, /Only the test digit/);
  assert.match(run(1, [file, "2", "1", "2"]).stdout, /12, 13, 14, 15/);
  for (const value of ["0", "1.5", "2x", "99999999999999999"]) run(2, [file, value, "1", "2"]);
  assert.equal(readFileSync(file, "utf8"), source);
  assert.deepEqual(readdirSync(dir), ["PRIVATE PRICE.md"]);
  for (const bad of [Buffer.of(0xff), "SECRET\0", "a\rb", "x".repeat(65537)]) {
    writeFileSync(file, bad);
    run(2, [file, "1", "1", "2"]);
  }
  if (process.platform !== "win32") {
    const link = join(dir, "link.mjs");
    symlinkSync(cli, link);
    run(2, [file, "1", "1", "2"], link);
  }
});
