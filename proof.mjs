import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { renderToHtml, renderToText } from "@gotipe/core/server";

for (const name of ["window", "document", "DOMParser"]) {
  assert.equal(typeof globalThis[name], "undefined", `${name} must be absent`);
}
const require = createRequire(import.meta.url);
assert.throws(() => require.resolve("@gotipe/wasm"), { code: "MODULE_NOT_FOUND" });

const document = {
  version: 1,
  blocks: [
    {
      id: "title", type: "heading", attrs: { level: 2 },
      content: [{ text: "Status <review> & café", marks: [] }], children: [],
    },
    {
      id: "list", type: "bulletList", attrs: {}, content: null,
      children: [{
        id: "item", type: "listItem", attrs: {}, children: [],
        content: [{ text: "Привет 😀 & <done>", marks: [{ type: "bold", attrs: {} }] }],
      }],
    },
  ],
};
const serialized = JSON.stringify(document);
const input = JSON.parse(serialized);
const before = structuredClone(input);
const rejectionMessage = "Server rendering takes a document object: pass JSON.parse(json)";
const cases = [];

for (const [name, render] of [["HTML", renderToHtml], ["text", renderToText]]) {
  const pending = render(serialized);
  assert.ok(pending instanceof Promise, `${name} rendering must return a Promise`);
  await assert.rejects(pending, (error) => {
    assert.ok(error instanceof TypeError);
    assert.equal(error.message, rejectionMessage);
    return true;
  });
  cases.push({ name: `${name} rejects raw JSON text asynchronously`, passed: true });
}

const html = await renderToHtml(input);
assert.equal(html, "<h2>Status &lt;review&gt; &amp; café</h2>\n<ul>\n<li><strong>Привет 😀 &amp; &lt;done&gt;</strong></li>\n</ul>");
assert.deepEqual(input, before);
cases.push({ name: "exact HTML with escaped text and nested bold content", passed: true });

const text = await renderToText(input);
assert.equal(text, "Status <review> & café\nПривет 😀 & <done>");
assert.deepEqual(input, before);
assert.equal(JSON.stringify(input), serialized);
cases.push({ name: "exact plain text with unchanged input document", passed: true });

console.log(JSON.stringify({ entry: "@gotipe/core/server", noDom: true, optionalWasmAbsent: true, cases, html, text }, null, 2));
