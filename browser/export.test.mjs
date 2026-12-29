import { strict as assert } from "node:assert";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { logoHint, makePair } from "./export.mjs";
import { checkPng, InputError, maxText, readText } from "./inputs.mjs";

const example = "../markdown-to-pdf-docx/";
const source = await readFile(example + "proposal.md", "utf8");
const name = "gotipe-logo-64.webp";
const logo = { name, bytes: await readFile(example + name) };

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
