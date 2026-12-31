# Export a local Markdown file to PDF and Word

[Open the exporter](https://veniameen.github.io/gotipe-node-render-example/).
The page loads the fonts and WebAssembly renderer first. When **Open file** becomes
available, you can disconnect and keep using the tab. The example runs without an
account or an API key.

1. Choose **Load example** to try a proposal, or **Open file** to read a trusted
   UTF-8 note up to 64 KiB. You can also paste text.
2. For your own logo, put `![Logo](./logo.png)` on a line by itself with blank lines
   around it. A bare filename such as `![Logo](logo.png)` works too.
   Choose **Add PNG logo** and select that file. Match the filename exactly.
   Use one PNG up to 1 MiB and 2048 × 2048 pixels. The bundled sample has its own WebP.
3. Choose **Create both files**. Download and reopen both copies. Change a fee in
   Markdown and export a second pair. Check the fee in the new PDF and the Word
   table. A change made in Word alone leaves the PDF untouched.

If the PDF fonts cannot display a character, the page offers **Download DOCX**
on its own. The Word file keeps the original text. Check the affected words in
a viewer with a suitable font. You can export a PDF from that viewer. The
browser demo never replaces a missing character to make the PDF succeed.

The page keeps the draft in memory and makes local download links. Any edit or
change of image clears both links. Save your changes outside the tab before you
close it. The original file stays untouched. The example never follows file
paths or fetches images in the Markdown. It handles a standalone logo. Inline
images, raw HTML and other Markdown extensions may appear as literal text.
Check the output before sharing.

[Report a result or a problem](https://github.com/veniameen/gotipe/issues/2).
GitHub replies are public. Describe just the action and what happened. Leave
out file names, documents, screenshots and client details.

## Check the two fees

[Watch the 24-second example](https://veniameen.github.io/gotipe-node-render-example/proposal.mp4) · [Captions](https://veniameen.github.io/gotipe-node-render-example/proposal.vtt) · [Open the PDF](https://veniameen.github.io/gotipe-node-render-example/proposal.pdf) · [Download the DOCX](https://veniameen.github.io/gotipe-node-render-example/proposal.docx)

The first pair in the video shows what happens if you change only the Word
document. To reproduce it, export the loaded example, keep the PDF and edit
the Site visit cell in a copy of the DOCX. The original PDF still says EUR 240.
Go back to the Markdown, change the same fee to EUR 250 and export a fresh pair.
The two downloads above come from this second export. The other fees stay at
EUR 120 and EUR 90.

The video uses Chrome captures, labels and a pointer added for clarity.
The first DOCX edit changed a single table cell in the document XML.
LibreOffice rendered the DOCX previews. Spacing and fonts can vary by reader.
The proposal is fictional. The video and example were prepared with AI assistance.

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
