# Why GoTipe prints HTML tags in a PDF or Word file

Three copies of the 09:14 to nowhere, all made with GoTipe, our Markdown editor library. In the first PDF the line with the departure time begins like this.

```html
<tr><td>72</td><td>09:14</td></tr>
```

In the second you get the whole timetable on one line.

`| Train | Time | | 72 | 09:14 |`

The third has 72 under Train and 09:14 under Time. All three went through the same PDF writer.

## What did the Markdown reader see?

For the first copy we put a complete HTML table in a Markdown file. At the point where you’d expect to find two rows in memory there’s one lump of text, tags and all. Try these two lines with the HTML in `source` and `parseMarkdown` from `@gotipe/markdown`.

```js
const { doc } = parseMarkdown(source);
console.log(doc.blocks[0].type, doc.blocks[0].attrs?.kind);
```

You’ll get `markdownRaw html`. The library keeps the original HTML so it can write it back out to Markdown. Both document writers print the lot.

For the third copy we used the little pipe table in the script below. To make the second we took a line out of the third. Which line? The one we could most easily do without on paper, the [row of dashes](https://github.github.com/gfm/#tables-extension-) just under the column headings. Lose that and the two remaining lines make a paragraph.

## Make the three copies

On a Mac with Node.js 24, put [this ZIP](https://gotipe.com/examples/gotipe-markdown-export.zip) in an empty directory and run

```sh
unzip gotipe-markdown-export.zip
cd markdown-to-pdf-docx
npm ci --ignore-scripts --no-audit --no-fund
```

Save the following as `train.mjs` alongside `render.mjs`.

```js
import { mkdtemp, writeFile } from "node:fs/promises";
import { parseMarkdown } from "@gotipe/markdown";
import { renderDocuments } from "./render.mjs";

const timetable = `| Train | Time |
| --- | --- |
| 72 | 09:14 |
`;

const samples = {
  tags: `<table><tr><th>Train</th><th>Time</th></tr>
<tr><td>72</td><td>09:14</td></tr></table>
`,
  pipes: timetable.replace("| --- | --- |\n", ""),
  train: timetable,
};

const dir = await mkdtemp("trains-");
console.log(dir);
for (const [name, source] of Object.entries(samples)) {
  const { doc } = parseMarkdown(source);
  const block = doc.blocks[0];
  console.log(name, block.type, block.attrs?.kind ?? "");
  const { pdf, docx } = await renderDocuments(source);
  await writeFile(`${dir}/${name}.pdf`, pdf);
  await writeFile(`${dir}/${name}.docx`, docx);
}
```

Run `node train.mjs`. The first thing it prints is the name of a new directory. Change into it. There are three Word files in there too.

## Which Word file has cells?

Here’s a quick count of the opening tags our Word writer uses for tables.

```sh
for f in tags.docx pipes.docx train.docx; do
  printf '%s ' "$f"
  unzip -p "$f" word/document.xml | grep -o '<w:tbl>' | wc -l
done
```

We got 0 for `tags.docx`, 0 for `pipes.docx` and 1 for `train.docx`. We counted four cells in that last file. Looking for the departure time would have got us a match in all six files.

If you generate one timetable to a file, there’s an earlier place to catch both mistakes. In the test for the generator, just after reading the Markdown into `doc`, add

```js
if (doc.blocks.length !== 1 || doc.blocks[0].type !== "table") {
  throw new Error("Expected one timetable");
}
```

Both bad copies failed here. Mind you, so would a timetable with a perfectly reasonable footnote about Sunday services. This test assumes the table is the entire document.

If you’ve already got a table in a GoTipe editor, [send the document JSON to the writers](https://gotipe.com/docs/conversion/server/?utm_source=github&utm_medium=referral&utm_campaign=raw_table#export-document-json-to-pdf-and-docx). You can leave Markdown out of it.

We maintain GoTipe. The four GoTipe packages in this example are MIT-licensed. The ready-made editor UI has a commercial license. We drafted this article with AI assistance and checked the PDF text and the DOCX XML on macOS. We didn’t open the files in Microsoft Word.
