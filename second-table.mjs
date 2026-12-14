import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createHeadlessEditor } from "@gotipe/core/server";
import { parseMarkdown, serializeMarkdown } from "@gotipe/markdown";

const source = [
  "| Plan | Cost |",
  "| --- | --- |",
  "| Day | 42 |",
  "",
  "| Plan | Cost |",
  "| --- | --- |",
  "| Night | 53 |",
  "",
].join("\n");

const { doc, snapshot } = parseMarkdown(source);
assert.deepEqual(doc.blocks.map((block) => block.type), ["table", "table"]);
const night = doc.blocks[1].children[1];
assert.equal(night.children[0].content[0].text, "Night");
const cell = night.children[1];
assert.deepEqual(cell.content, [{ text: "53", marks: [] }]);

const editor = await createHeadlessEditor({ extensions: [], content: doc });
let saved;
try {
  const blockId = cell.id;
  const applied = editor.dispatch({
    steps: [
      { type: "deleteText", blockId, from: 0, to: 2 },
      { type: "insertText", blockId, offset: 0, text: "59", marks: [] },
    ],
  });
  assert.equal(applied, true);
  saved = serializeMarkdown(editor.getJSON(), snapshot).text;
} finally {
  editor.destroy();
}
assert.equal(saved, source.replace("53", "59"));
const original = Buffer.from(source);
const updated = Buffer.from(saved);
assert.equal(original.length, updated.length);
assert.equal(original.filter((byte, i) => byte !== updated[i]).length, 1);

console.log("- " + source.split("\n")[6]);
console.log("+ " + saved.split("\n")[6]);
console.log("1 byte changed");

let current = saved;
for (let cycle = 1; cycle <= 5; cycle++) {
  const reopened = parseMarkdown(current);
  assert.deepEqual(reopened.doc.blocks.map((block) => block.type), ["table", "table"]);
  current = serializeMarkdown(reopened.doc, reopened.snapshot).text;
  assert.equal(current, saved);
  console.log(`Reopen ${cycle}/5`, createHash("sha256").update(current).digest("hex"));
}
