import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const logo = fileURLToPath(new URL("./gotipe-logo-64.webp", import.meta.url));
const offer = "Private café offer.md";
const content = "# Quote\n\n| Part | Price |\n| --- | --- |\n| Visit | EUR 240 |\n";

/** @param {import("node:test").TestContext} t */
async function setup(t) {
  const cwd = await mkdtemp(join(tmpdir(), "review café "));
  t.after(() => rm(cwd, { force: true, recursive: true }));
  /** @param {string} name @param {...string} args */
  const run = (name, ...args) =>
    spawnSync(process.execPath, [fileURLToPath(new URL(name, import.meta.url)), ...args], {
      cwd,
      encoding: "utf8",
      timeout: 15000,
    });
  const source = join(cwd, offer);
  /** @param {string | Buffer} text */
  const put = (text) => writeFile(source, text);
  /** @param {...string} args */
  async function create(...args) {
    const [mode, ...rest] = args;
    const child = mode === "--logo" ? run("with-logo.mjs", ...rest) : run("export.mjs", ...args);
    assert.equal(child.status, 0, child.stderr);
    const dir = child.stdout.match(/in (review-[a-zA-Z0-9]+)\//)?.[1];
    assert.ok(dir);
    const stem = mode === "proposal" ? mode : mode ? "document" : "note";
    return ["pdf", "docx"].map((ext) => join(cwd, dir, `${stem}.${ext}`));
  }
  /** @param {number} status @param {...string} args */
  function check(status, ...args) {
    const result = run("check-pair.mjs", ...args);
    assert.equal(result.status, status, result.stderr);
    assert.doesNotMatch(
      result.stdout + result.stderr,
      /Private|café|EUR|review-|file:|gotipe-logo|https?:|offer\.md/i,
    );
    if (status === 2) {
      assert.equal(result.stdout, "");
      assert.ok(result.stderr.trim());
    } else {
      assert.equal(result.stderr, "");
    }
    return result.stdout.trim();
  }
  return { cwd, check, create, put, source };
}

test("both bundled pairs match their own render settings", async (t) => {
  const { create, check } = await setup(t);
  const a = await create();
  const b = await create("proposal");
  assert.equal(check(0, ...a, "note"), "PDF: MATCH\nDOCX: MATCH");
  assert.equal(check(0, ...b, "proposal"), "PDF: MATCH\nDOCX: MATCH");
  assert.match(check(1, ...a, "proposal"), /PDF: REVIEW\nDOCX: REVIEW/);
});

for (const image of [false, true]) {
  const label = image ? "with a logo" : "without a logo";
  test(`finds a stale PDF or DOCX without writing files ${label}`, async (t) => {
    const { cwd, check, create, put, source } = await setup(t);
    const text = (image ? "![Offer](./gotipe-logo-64.webp)\n\n" : "") + content;
    const args = image ? ["--logo", offer, logo] : ["--input", offer];
    await put(text);
    const [pdf, docx] = await create(...args);
    assert.equal(check(0, pdf, docx, ...args), "PDF: MATCH\nDOCX: MATCH");
    await put(text.replace("240", "255"));
    const [nextPdf, nextDocx] = await create(...args);
    const snapshot = async () => {
      const names = (await readdir(cwd, { recursive: true })).sort();
      const files = [source, pdf, docx, nextPdf, nextDocx];
      const data = await Promise.all(files.map((file) => readFile(file)));
      return { names, data };
    };
    const before = await snapshot();
    assert.match(check(1, pdf, nextDocx, ...args), /PDF: REVIEW\nDOCX: MATCH/);
    assert.match(check(1, nextPdf, docx, ...args), /PDF: MATCH\nDOCX: REVIEW/);
    assert.match(check(1, pdf, docx, ...args), /PDF: REVIEW\nDOCX: REVIEW/);
    assert.equal(check(0, nextPdf, nextDocx, ...args), "PDF: MATCH\nDOCX: MATCH");
    assert.deepEqual(await snapshot(), before);
  });
}

test("rejects incomplete commands, unreadable files and bad inputs without leaking names", async (t) => {
  const { cwd, check, create, put } = await setup(t);
  const [pdf, docx] = await create();
  check(2);
  check(2, pdf, docx);
  check(2, pdf, docx, "proposal", "extra");
  check(2, pdf, docx, "--logo", offer);
  check(2, pdf, docx, "--input", offer);
  check(2, pdf, "Private.docx", "note");
  check(2, cwd, docx, "note");
  await put(Buffer.from([0xff]));
  check(2, pdf, docx, "--input", offer);
  await put(`![Private](https://example.invalid/private.png)\n\n${content}`);
  check(2, pdf, docx, "--logo", offer, logo);
  check(2, pdf, docx, "--input", offer);
  await writeFile(docx, Buffer.from("PK"));
  assert.match(check(1, pdf, docx, "note"), /PDF: MATCH\nDOCX: REVIEW/);
});
