# Export a local Markdown file to PDF and Word

[Open the exporter](https://veniameen.github.io/gotipe-node-render-example/).
The page loads the fonts and WebAssembly renderer first. When **Open file** becomes
available, you can disconnect and keep using the tab. The example runs without an
account or an API key.

1. Choose **Load example** to try a proposal, or **Open file** to read a trusted
   UTF-8 note up to 64 KiB. You can also paste text.
2. For your own logo, put `![Logo](./logo.png)` on a line by itself with blank lines
   around it. Choose **Add PNG logo** and select that file. Match the filename exactly.
   Use one PNG up to 1 MiB and 2048 × 2048 pixels. The bundled sample has its own WebP.
3. Choose **Create both files**. Download and reopen both copies. Change a fee in
   Markdown and export a second pair. Check the fee in the new PDF and the Word
   table. A change made in Word alone leaves the PDF untouched.

The page keeps the draft in memory and makes local download links. Any edit or
change of image clears both links. Save your changes outside the tab before you
close it. The original file stays untouched. The example never follows file
paths or fetches images in the Markdown. It handles a standalone logo. Inline
images, raw HTML and other Markdown extensions may appear as literal text.
Check the output before sharing.

[Report a result or a problem](https://github.com/veniameen/gotipe/issues/2).
GitHub replies are public. Describe just the action and what happened. Leave
out file names, documents, screenshots and client details.

## Run locally

From this directory with Node.js 24 and npm, run

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run build
npm run preview
```

Open the loopback address printed by Vite. The page uses the published GoTipe
Markdown parser, headless editor and export renderer in a web worker. The
[Node.js example](../markdown-to-pdf-docx/) also supports checking whether a
returned DOCX and a PDF still match the same Markdown.

The code is [MIT licensed](../LICENSE). Keep the generated `licenses.txt` with
the build. It includes notices for the bundled fonts and software.
