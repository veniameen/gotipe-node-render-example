"""Check the generated sample's Word table and the drawing it references."""

from pathlib import Path
import subprocess
import tempfile
from xml.etree import ElementTree
from zipfile import ZipFile

EXPORTER = Path(__file__).resolve().parents[1] / "markdown-to-pdf-docx"
NS = {
    "w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
}
EMBED = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}embed"


def check_document(path, fee):
    with ZipFile(path) as archive:
        doc = ElementTree.fromstring(archive.read("word/document.xml"))
        [table] = doc.findall(".//w:tbl", NS)
        rows = [
            ["".join(t.text or "" for t in cell.findall(".//w:t", NS))
             for cell in row.findall("w:tc", NS)]
            for row in table.findall("w:tr", NS)
        ]
        if [row[2] for row in rows] != ["Fee", fee, "EUR 120", "EUR 90"]:
            raise ValueError("Unexpected fee cells")
        if rows[1][0] != "Site visit":
            raise ValueError("First fee is in the wrong row")
        [picture] = doc.findall(".//w:drawing//a:blip", NS)
        links = ElementTree.fromstring(archive.read("word/_rels/document.xml.rels"))
        [image] = [link for link in links if link.get("Id") == picture.attrib[EMBED]]
        if not image.attrib["Type"].endswith("/image") or image.get("TargetMode") == "External":
            raise ValueError("Expected an embedded image")
        if not archive.read("word/" + image.attrib["Target"]).startswith(b"\x89PNG\r\n\x1a\n"):
            raise ValueError("Missing PNG logo")


def main():
    source = (EXPORTER / "proposal.md").read_text(encoding="utf-8")
    with tempfile.TemporaryDirectory() as temp:
        for amount in ("EUR 240", "EUR 255"):
            folder = Path(temp) / amount
            folder.mkdir()
            offer = folder / "offer.md"
            offer.write_text(source.replace("EUR 240", amount), encoding="utf-8")
            subprocess.run(
                ["node", EXPORTER / "with-logo.mjs", offer, EXPORTER / "gotipe-logo-64.webp"],
                cwd=folder, check=True,
            )
            [word] = folder.glob("review-*/document.docx")
            check_document(word, amount)
    print("Both Word tables and embedded logos verified.")


if __name__ == "__main__":
    main()
