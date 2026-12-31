import { strict as assert } from "node:assert";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { logoHint, makePair } from "./export.mjs";
import { checkPng, InputError, maxText, readText } from "./inputs.mjs";

const example = new URL("../markdown-to-pdf-docx/", import.meta.url);
const source = await readFile(new URL("proposal.md", example), "utf8");
const name = "gotipe-logo-64.webp";
const logo = { name, bytes: await readFile(new URL(name, example)) };

test("only bounded, nonempty UTF-8 text enters the draft", () => {
  for (const bytes of [Buffer.of(0xff), Buffer.of(0), Buffer.from("   "), Buffer.from("é".repeat(maxText))]) {
    assert.throws(() => readText(bytes), InputError);
  }
  assert.equal(readText(Buffer.from("\uFEFFПривет 👋")), "Привет 👋");
});

test("reject a different format or excessive PNG dimensions before rendering", () => {
  assert.throws(() => checkPng(logo.bytes), InputError);
  const header = Buffer.alloc(33);
  header.write("89504e470d0a1a0a0000000d494844520000080100000010", "hex");
  assert.throws(() => checkPng(header), /2048/);
});

test("the selected image must match exactly one block", async () => {
  for (const [input, selected] of [
    [source, undefined],
    [source, { ...logo, name: "other.png" }],
    ["# Test", logo],
    [source + "\n\n" + source, logo],
    ["![private](https://example.invalid/client.png)", logo],
    ["![private](../client.png)", undefined],
  ]) {
    await assert.rejects(makePair(input, selected), { name: "Error", message: logoHint });
  }
});

test("produce a pair from either a note or an illustrated table", async () => {
  for (const [input, selected] of [["# Привет мир\n\nGood morning 123.", undefined], [source, logo]]) {
    const { pdf, docx } = await makePair(input, selected);
    assert.equal(Buffer.from(pdf).subarray(0, 5).toString(), "%PDF-");
    assert.equal(Buffer.from(docx).subarray(0, 2).toString(), "PK");
  }
});

test("the selected logo can use either local spelling and no other path", async () => {
  for (const prefix of ["", "./"]) {
    const { pdf, docx } = await makePair(`![Offer](${prefix}${name})`, logo);
    assert.ok(Buffer.from(pdf).includes("/Subtype /Image"));
    assert.ok(Buffer.from(docx).includes("word/media/image1.png"));
  }
  for (const src of [`../${name}`, `/${name}`, `sub/${name}`, `https://example.invalid/${name}`,
    `${name}?q`, `${name}#mark`, `././${name}`, name.toUpperCase()]) {
    await assert.rejects(makePair(`![Offer](${src})`, logo), InputError);
  }
  for (const selected of ["file:offer.png", "a/b.png", "a\\b.png", "../offer.png"]) {
    await assert.rejects(makePair(`![Offer](${selected})`, { ...logo, name: selected }), InputError);
  }
});

test("a missing PDF glyph preserves the Word table and the next export can make both files", async () => {
  const table = "| Task | Status |\n| --- | --- |\n| Backup | 失败 |\n";
  const { pdf, docx } = await makePair(table);
  assert.equal(pdf, null);
  assert.ok(Buffer.from(docx).includes("word/document.xml"));
  const next = await makePair(table.replace("失败", "Retry"));
  assert.equal(Buffer.from(next.pdf).subarray(0, 5).toString(), "%PDF-");
  assert.ok(Buffer.from(next.docx).includes("word/document.xml"));
});

test("Word still embeds the selected logo when a PDF font is missing", async () => {
  const input = source + "\n\n東京\n";
  const { pdf, docx } = await makePair(input, logo);
  assert.equal(pdf, null);
  assert.ok(Buffer.from(docx).includes("word/media/image1.png"));
  await assert.rejects(makePair(input, { ...logo, name: "other.png" }), InputError);
  await assert.rejects(makePair(input, { ...logo, bytes: Buffer.of(1, 2, 3) }), {
    code: "IMAGE_ERROR",
  });
});
