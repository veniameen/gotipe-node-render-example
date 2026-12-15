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
