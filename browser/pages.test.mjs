import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildExporter } from "./build.mjs";
import { pagesMetadata } from "./pages.mjs";

const pages = {
  GITHUB_ACTIONS: "true",
  GITHUB_REPOSITORY: "veniameen/gotipe-node-render-example",
  GITHUB_REF: "refs/heads/main",
  GITHUB_EVENT_NAME: "push",
};

test("only official Pages deployments opt into the site URLs", () => {
  for (const change of [
    { GITHUB_ACTIONS: undefined },
    { GITHUB_REPOSITORY: "fork/gotipe-node-render-example" },
    { GITHUB_REF: "refs/heads/preview" },
    { GITHUB_EVENT_NAME: "pull_request" },
  ]) assert.equal(pagesMetadata({ ...pages, ...change }), false);
  assert.ok(pagesMetadata({ ...pages, GITHUB_EVENT_NAME: "workflow_dispatch" }));
});

async function files(env) {
  const { output } = await buildExporter(env, false);
  return Object.fromEntries(output.map((file) => [file.fileName, file.source ?? file.code]));
}

function checkFeedbackLinks(html) {
  const readme = readFileSync("../README.md", "utf8");
  const form = readme.match(/https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+\/viewform/)?.[0];
  assert.ok(form, "Missing public feedback URL in README");
  const footer = html.match(/<footer>([\s\S]*?)<\/footer>/)?.[1];
  assert.ok(footer, "Missing exporter footer");
  const separate = 'target="_blank" rel="noopener noreferrer"';
  assert.ok(footer.includes(`<a href="${form}" ${separate}>Answer one question (no sign-in)</a>`));
  assert.equal(html.split("docs.google.com").length, 2, "Only the feedback link may reference Google Forms");
  assert.ok(footer.includes(`<a href="https://github.com/veniameen/gotipe/issues/2" ${separate}>Reply on GitHub</a>`));
  assert.ok(footer.includes("Public, omit files and names"));
}

test("the published head and its reference files stay out of portable builds", async () => {
  const local = await files({});
  const site = await files(pages);
  checkFeedbackLinks(local["index.html"]);
  checkFeedbackLinks(site["index.html"]);
  const html = site["index.html"];
  const url = "https://veniameen.github.io/gotipe-node-render-example/";
  assert.doesNotMatch(local["index.html"], /rel="canonical"|llms\.txt|preview\.png|og:|twitter:/);
  assert.ok(html.includes(`<link rel="canonical" href="${url}">`));
  assert.ok(html.includes('<link rel="help" href="./llms.txt" type="text/plain">'));
  assert.ok(html.includes(`property="og:url" content="${url}"`));
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
  for (const prefix of ["og", "twitter"]) {
    assert.ok(html.includes(`"${prefix}:image" content="${url}preview.png"`));
    assert.match(html, new RegExp(`"${prefix}:image:alt" content="[^"]+North Pier[^"]+DOCX`));
    assert.ok(html.includes(`"${prefix}:title" content="${html.match(/<title>([^<]+)/)[1]}"`));
    assert.ok(html.includes(`"${prefix}:description" content="${html.match(/name="description" content="([^"]+)/)[1]}"`));
  }
  assert.ok(html.startsWith(local["index.html"].split("</head>")[0]));
  assert.equal(html.split("</head>")[1], local["index.html"].split("</head>")[1]);
  const png = Buffer.from(site["preview.png"]);
  assert.deepEqual(png, readFileSync("preview.png"));
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  assert.equal(Buffer.from(site["llms.txt"]).toString(), readFileSync("llms.txt", "utf8"));
  const guides = ["../README.md", "README.md", "llms.txt"].map((file) => readFileSync(file, "utf8"));
  const signatures = { mp4: [4, "ftyp"], vtt: [0, "WEBVTT"], pdf: [0, "%PDF-"], docx: [0, "PK\x03\x04"] };
  for (const [extension, [offset, signature]] of Object.entries(signatures)) {
    const name = "proposal." + extension;
    assert.equal(local[name], undefined);
    const bytes = Buffer.from(site[name]);
    assert.deepEqual(bytes, readFileSync(name));
    assert.equal(bytes.toString("ascii", offset, offset + signature.length), signature);
    for (const guide of guides) assert.ok(guide.includes("(" + url + name + ")"), name);
    delete site[name];
  }
  delete site["llms.txt"];
  delete site["preview.png"];
  delete site["index.html"];
  delete local["index.html"];
  assert.deepEqual(Object.keys(site).sort(), Object.keys(local).sort());
  for (const path of Object.keys(site)) assert.deepEqual(site[path], local[path], path);
});

test("the public project and agent guide both point to the offline archive", () => {
  const base = "https://veniameen.github.io/gotipe-node-render-example/gotipe-table-check.zip";
  for (const path of ["../README.md", "llms.txt"]) {
    const guide = readFileSync(path, "utf8");
    for (const link of [base, base + ".sha256"]) assert.ok(guide.includes("(" + link + ")"));
    assert.ok(guide.includes("node table-check.mjs fees.md 2 1 2"));
  }
  assert.ok(readFileSync("../.github/workflows/browser.yml", "utf8").includes("run: npm run build:table"));
});
