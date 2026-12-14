# Turn one Markdown note into a PDF and a Word file

Start in this folder with Node.js 24 and npm. The first command installs four published GoTipe packages from npm. The second runs the local script. It needs no browser, API key, server or installed office suite.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm start
```

Open the new `review-*` directory. Compare `note.pdf` and `note.docx`. Both should have the heading “Where did my edit go?”, a three-step list and the words **Draft A1** and **Draft B2**. Change **Draft B2** to **Draft B3** in `note.md` and run `npm start` again. Find **Draft B3** in the second list item of both new files. The first pair should still say **Draft B2**.

[Share the note export result on GitHub](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Node%20Markdown%20export). Include your Node.js version and what happened in each file. If a command failed, say which one. Reports are public. Keep personal notes, file paths and credentials out.

The script parses the example once and uses the same headless document for both calls. The PDF has a fixed layout. A word processor can reflow the DOCX. Neither output preserves the original Markdown bytes. Keep the source if its formatting matters.

## Export your own Markdown file

From `markdown-to-pdf-docx`, point the script at a UTF-8 file. For example, if
`My note.md` is one directory above this one, run

```sh
npm start -- --input "../My note.md"
```

Open `document.pdf` and `document.docx` in the new `review-*` directory. Find
a line from your note in both. The script reads the source locally and leaves
it untouched. Start with a text note. This command has no image resolver for
file paths or remote URLs. The proposal below uses its own bundled logo.

## Try a table and a local image

Open the [sample PDF](https://gotipe.com/examples/markdown-proposal/proposal.pdf) and [Word document](https://gotipe.com/examples/markdown-proposal/proposal.docx). In `proposal.md`, change the site visit from EUR 240 to EUR 250. Run the following command from the same folder.

```sh
npm run proposal
```

Look for EUR 250 in the first item of the table in both new files. The other fees should still be EUR 120 and EUR 90. The PDF has grid lines. The DOCX has editable table cells without borders.

The logo sits on its own line. Both exporters ask `resolveImage` for `./gotipe-logo-64.webp`. The callback reads only the bundled logo, even if a different file exists next to it. Try changing the link to `./missing.webp`. The script should stop before writing a pair. It never uses the supplied path to open a file or fetch a URL. Inline data images are handled separately by the exporters.

[Share the proposal export result on GitHub](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Node%20proposal%20export). Did the new fee reach both files? Reports are public. Use the sample amounts and leave out your own documents, paths and credentials.

## Packages and rights

The four installed packages are MIT licensed. The prebuilt GoTipe UI uses separate commercial terms. The logo identifies the sample. Replace it with your own artwork for a client project.

[PDF options](https://gotipe.com/docs/conversion/pdf/) · [Word options](https://gotipe.com/docs/conversion/docx/) · [Package licenses](https://gotipe.com/docs/resources/licensing/) · [Source](https://github.com/veniameen/gotipe)

Prepared by the GoTipe project with AI assistance.
