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

Use UTF-8. Keep the note and any logo **outside the project**, especially
if you plan to push a Git commit. Stay in `markdown-to-pdf-docx` for both
layouts. If you have a full project, the folder above you is still part of it.

**Full GitHub project** (clone, template or full ZIP). Put `My note.md` beside
the project folder, two levels above the script.

```sh
node export.mjs --input "../../My note.md"
```

**Small ZIP from gotipe.com**. Extract it into a private folder outside any
repository. Put `My note.md` beside the extracted `markdown-to-pdf-docx` folder.

```sh
npm start -- --input "../My note.md"
```

npm prints the command arguments. To avoid echoing a private filename, use
`node export.mjs --input "../My note.md"` directly. Keep terminal history private.
Both commands also accept an absolute path in quotes.

Open `document.pdf` and `document.docx` in the new `review-*` directory. Find
a line from your note in both. The script reads the source locally and leaves
it untouched. Start with a text note. This command has no image resolver for
file paths or remote URLs. For a proposal with an image, [choose a local logo](#use-your-own-logo).

Did the same line appear in both files? [Share the result of your own export](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Local%20Markdown%20export).
Sign in to GitHub and say which formats you checked and what happened.
The issue is public. Omit the line itself, file names, paths, attachments,
credentials and customer details.

## Try a table and a local image

Open the [sample PDF](https://gotipe.com/examples/markdown-proposal/proposal.pdf) and [Word document](https://gotipe.com/examples/markdown-proposal/proposal.docx). In `proposal.md`, change the site visit from EUR 240 to EUR 250. Run the following command from the same folder.

```sh
npm run proposal
```

Look for EUR 250 in the first item of the table in both new files. The other fees should still be EUR 120 and EUR 90. The PDF has grid lines. The DOCX has editable table cells without borders.

The logo sits on its own line. Both exporters ask `resolveImage` for `./gotipe-logo-64.webp`. The callback reads only the bundled logo, even if a different file exists next to it. Try changing the link to `./missing.webp`. The script should stop before writing a pair. It never uses the supplied path to open a file or fetch a URL. Inline data images are handled separately by the exporters.

[Share the proposal export result on GitHub](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Node%20proposal%20export). Did the new fee reach both files? Reports are public. Use the sample amounts and leave out your own documents, paths and credentials.

A change in a Word cell stays in that copy. To update the PDF too, apply
the approved change in the Markdown source and export again. In the full
project you can [check a PDF and DOCX before sending](../README.md#check-a-pdf-and-docx-before-sending)
without writing another pair.

## Use your own logo

Stay in the same folder. Try the included proposal first.

```sh
node with-logo.mjs proposal.md gotipe-logo-64.webp
```

In the new `review-*` folder, look for the logo above the heading in
`document.pdf` and `document.docx`. This command uses A4 for the PDF.

Put `My proposal.md` and a small `logo.png` in the same private location as
[the note above](#export-your-own-markdown-file). In the proposal, leave a blank
line on each side of the image.

```md
![Company logo](./logo.png)

| Item | Fee |
| --- | ---: |
| Site visit | EUR 250 |
```

**Full GitHub project** (inputs beside the project folder)

```sh
node with-logo.mjs "../../My proposal.md" "../../logo.png"
```

**Small ZIP from gotipe.com** (inputs beside `markdown-to-pdf-docx`)

```sh
node with-logo.mjs "../My proposal.md" "../logo.png"
```

Open both files and find the logo and EUR 250. Change the fee to EUR 260 in
the Markdown and repeat the same command. Look for EUR 260 beside “Site visit”
in the new PDF and in the editable Word cell. The first pair should still
show EUR 250. If you don't need a logo, remove the image line and use the
[plain Markdown command](#export-your-own-markdown-file) with the proposal path.

The second argument selects the only external image file the script reads.
Match the filename exactly. Both `logo.png` and `./logo.png` work in the full
project. Keep `./` for older ZIPs. Other paths and remote
URLs passed to the image resolver stop the export. Embedded data images are
handled separately. Keep your inputs and generated documents private.

[Ask for help or share a result](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Local%20proposal%20export).
Did the logo and price come through in both formats? Say whether you used the
sample or your own file. This is public. Omit documents, filenames, paths,
client details and actual amounts.

## Packages and rights

The four installed packages are MIT licensed. The logo identifies the sample. Replace it with your own artwork for a client project.

[PDF options](https://gotipe.com/docs/conversion/pdf/) · [Word options](https://gotipe.com/docs/conversion/docx/) · [Package licenses](https://github.com/veniameen/gotipe/blob/main/docs-site/resources/licensing.md) · [Source](https://github.com/veniameen/gotipe)

Prepared by the GoTipe project with AI assistance.
