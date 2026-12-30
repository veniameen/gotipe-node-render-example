import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./with-logo.mjs", import.meta.url));
const logo = await readFile(new URL("./gotipe-logo-64.webp", import.meta.url));

async function setup(t, source) {
  const cwd = await mkdtemp(join(tmpdir(), "proposal-"));
  t.after(() => rm(cwd, { force: true, recursive: true }));
  await mkdir(join(cwd, "My notes"));
  const file = join(cwd, "My notes", "offer.md");
  const asset = join(cwd, "logo.webp");
  await writeFile(file, source);
  await writeFile(asset, logo);
  // A relative URL in the note must never decide which file gets read.
  await writeFile(join(cwd, "My notes", "logo.webp"), "not an image");
  function run() {
    return spawnSync(process.execPath, [script, file, asset], { cwd, encoding: "utf8" });
  }
  async function outputs() {
    return (await readdir(cwd)).filter((name) => name.startsWith("review-"));
  }
  return { cwd, run, outputs, file, asset };
}

test("uses the chosen logo, leaves inputs intact and keeps previous exports", async (t) => {
  const note = "![Offer](./logo.webp)\n\n# Café 🧭\n\n| Part | Price |\n| --- | --- |\n| 1 | EUR 250 |\n";
  const { cwd, file, asset, run, outputs } = await setup(t, note);
  const a = run();
  assert.equal(a.status, 0, a.stderr);
  const [first] = await outputs();
  assert.ok(first);
  const pdf = await readFile(join(cwd, first, "document.pdf"));
  const word = await readFile(join(cwd, first, "document.docx"));
  assert.equal(pdf.toString("ascii", 0, 5), "%PDF-");
  assert.equal(word.toString("ascii", 0, 2), "PK");
  assert.ok(pdf.includes("/Subtype /Image"));
  assert.ok(word.includes("word/media/image1.png"));
  assert.ok(word.includes("word/document.xml"));
  assert.equal(await readFile(file, "utf8"), note);
  assert.deepEqual(await readFile(asset), logo);
  await writeFile(file, note.replace("250", "260"));
  assert.equal(run().status, 0);
  const folders = await outputs();
  assert.equal(folders.length, 2);
  const next = folders.find((name) => name !== first);
  assert.notDeepEqual(await readFile(join(cwd, next, "document.pdf")), pdf);
  assert.notDeepEqual(await readFile(join(cwd, next, "document.docx")), word);
  assert.deepEqual(await readFile(join(cwd, first, "document.pdf")), pdf);
  assert.deepEqual(await readFile(join(cwd, first, "document.docx")), word);
});

for (const [label, source] of [
  ["missing logo reference", "No image here."],
  ["parent directory", "![Logo](../logo.webp)"],
  ["folder", "![Logo](assets/logo.webp)"],
  ["different case", "![Logo](LOGO.webp)"],
  ["query", "![Logo](logo.webp?download)"],
  ["different name", "![Other](./private.webp)"],
  ["second image", "![Logo](./logo.webp)\n\n![Other](./private.webp)"],
  ["remote image", "![Logo](https://example.invalid/private.webp)"],
  ["broken UTF-8", Buffer.from([255])],
]) {
  test(label + " fails before creating a pair", async (t) => {
    const { run, outputs, cwd } = await setup(t, source);
    const child = run();
    assert.equal(child.status, 1);
    assert.match(child.stderr, /logo|UTF-8/i);
    assert.ok(!child.stderr.includes(cwd));
    assert.doesNotMatch(child.stderr, /private\.webp/);
    assert.deepEqual(await outputs(), []);
  });
}

test("missing and unreadable image data create no files", async (t) => {
  const { run, asset, outputs, cwd } = await setup(t, "![Logo](./logo.webp)\n\n# Offer");
  await writeFile(asset, "unreadable image");
  for (const phase of ["bad", "missing"]) {
    if (phase === "missing") await rm(asset);
    const child = run();
    assert.equal(child.status, 1, phase);
    assert.ok(!child.stderr.includes(cwd));
    assert.deepEqual(await outputs(), []);
  }
});

test("a bare name uses the selected image even with a decoy beside the note", async (t) => {
  const note = "![Offer](logo.webp)\n\n# Estimate";
  const { cwd, file, run, outputs } = await setup(t, note);
  const child = run();
  assert.equal(child.status, 0, child.stderr);
  const [folder] = await outputs();
  assert.ok((await readFile(join(cwd, folder, "document.pdf"))).includes("/Subtype /Image"));
  assert.ok((await readFile(join(cwd, folder, "document.docx"))).includes("word/media/image1.png"));
  assert.equal(await readFile(file, "utf8"), note);
});
