import { readFile } from "node:fs/promises";
import { renderToHtml, renderToText } from "@gotipe/core/server";

const path = process.argv[2];
if (!path) throw new Error("Usage: node render-file.mjs document.json");

const document = JSON.parse(await readFile(path, "utf8"));
const html = await renderToHtml(document);
const text = await renderToText(document);
console.log(JSON.stringify({ html, text }, null, 2));
