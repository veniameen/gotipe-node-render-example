import example from "../markdown-to-pdf-docx/proposal.md?raw";
import mark from "../markdown-to-pdf-docx/gotipe-logo-64.webp?inline";
import { InputError, checkPng, checkText, maxLogo, maxText, readText } from "./inputs.mjs";

const el = (id) => document.getElementById(id);
const draft = el("draft");
const text = el("text");
const create = el("export");
const links = [el("pdf"), el("docx")];
let logo;
let working = false;
let timer;

function report(message, error = false) {
  el("status").classList.toggle("error", error);
  el("status").textContent = message;
}

function discard() {
  for (const link of links) {
    if (link.hasAttribute("href")) URL.revokeObjectURL(link.href);
    link.removeAttribute("href");
  }
  el("pair").hidden = true;
  create.hidden = false;
}

function refresh() {
  discard();
  const bytes = new TextEncoder().encode(text.value).length;
  el("size").textContent = (bytes / 1024).toFixed(1) + " / 64 KiB";
  el("sample").hidden = Boolean(bytes || logo);
  el("clear").hidden = !el("sample").hidden;
  el("remove").hidden = !logo;
  el("logoLabel").textContent = logo ? "Replace logo" : "Add PNG logo";
  create.disabled = working || !text.value.trim() || bytes > maxText;
  report("Review the draft, then create both files.");
  if (bytes > maxText) report("Shorten the draft to 64 KiB.", true);
}

function lock(value) {
  working = value;
  draft.disabled = value;
  create.disabled = value;
}

function replaceDraft(source, image) {
  logo = image;
  text.value = source;
  text.setSelectionRange(0, 0);
  refresh();
  text.focus();
  text.scrollTop = 0;
}

async function select(input, isImage) {
  const file = input.files[0];
  input.value = "";
  if (!file || working) return;
  lock(true);
  discard();
  report("Reading the local file…");
  try {
    if (isImage) {
      if (file.size > maxLogo) throw new InputError("Choose a PNG logo up to 1 MiB.");
      const bytes = new Uint8Array(await file.arrayBuffer());
      checkPng(bytes);
      logo = { bytes, name: file.name };
      lock(false);
      refresh();
      report("PNG selected. Check the image line in your Markdown.");
    } else {
      if (file.size > maxText) throw new InputError("Choose up to 64 KiB of Markdown.");
      const source = readText(await file.arrayBuffer());
      lock(false);
      replaceDraft(source);
    }
  } catch (error) {
    lock(false);
    refresh();
    report((error instanceof InputError ? error.message : "Could not read the file.") +
      " The previous draft is unchanged.", true);
  }
}

el("open").onclick = () => {
  if (!text.value || confirm("Replace this draft and its logo with a file?")) el("file").click();
};
el("file").onchange = (event) => select(event.target, false);
el("add").onclick = () => el("image").click();
el("image").onchange = (event) => select(event.target, true);
el("remove").onclick = () => {
  logo = undefined;
  refresh();
};
el("clear").onclick = () => replaceDraft("");
el("sample").onclick = () => {
  replaceDraft(example, {
    name: "gotipe-logo-64.webp",
    bytes: Uint8Array.from(atob(mark.split(",")[1]), (letter) => letter.charCodeAt(0)),
  });
  report("Sample logo included. Try changing EUR 240 in the estimate.");
};
text.oninput = refresh;
window.addEventListener("pageshow", (event) => {
  if (event.persisted && !working) refresh();
});

const worker = new Worker(new URL("./worker.mjs", import.meta.url), { type: "module" });

function stop() {
  clearTimeout(timer);
  worker.terminate();
  discard();
  lock(true);
  // Keep the text selectable so a draft can be copied before reloading.
  draft.disabled = false;
  for (const button of draft.querySelectorAll("button")) button.disabled = true;
  text.readOnly = true;
  report("Exporter unavailable. Copy your draft before reloading the page.", true);
}

worker.onerror = stop;
worker.onmessage = ({ data }) => {
  clearTimeout(timer);
  if (data.failed) return stop();
  lock(false);
  refresh();
  if (data.ready) return;
  if (data.message) return report(data.message, true);
  const types = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
  [data.pdf, data.docx].forEach((bytes, index) => {
    links[index].hidden = bytes === null;
    if (bytes !== null) {
      links[index].href = URL.createObjectURL(new Blob([bytes], { type: types[index] }));
    }
  });
  create.hidden = true;
  el("pair").hidden = false;
  if (data.pdf === null) {
    report("Word is ready. The PDF fonts lack a character in this draft. Download the DOCX and check it in Word.", true);
    el("docx").focus({ preventScroll: true });
    return;
  }
  report("Ready. Download both files before changing the draft.");
  el("pdf").focus({ preventScroll: true });
};

create.onclick = () => {
  if (working) return;
  try {
    checkText(text.value);
  } catch (error) {
    return report(error.message, true);
  }
  lock(true);
  report("Creating both files in this tab…");
  timer = setTimeout(stop, 30000);
  worker.postMessage({ source: text.value, logo });
};
timer = setTimeout(stop, 45000);
