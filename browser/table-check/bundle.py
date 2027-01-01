"""Package the stand-alone command with its two dependency notices and verify it offline."""
from pathlib import Path
import json
import subprocess
import sys
import tempfile
import zipfile

src = Path(__file__).parent
root = src.parent
files = {"table-check.mjs": sys.stdin.buffer.read(), "LICENSE": (root.parent / "LICENSE").read_bytes()}
for name in ("README.md", "fees.md"):
    files[name] = (src / name).read_bytes()
for package, version in (("core", "0.1.7"), ("markdown", "0.1.4")):
    folder = root / "node_modules" / "@gotipe" / package
    spec = json.loads((folder / "package.json").read_text())
    if spec["license"] != "MIT" or spec["version"] != version:
        raise ValueError(f"Check notices for {package}")
    for path in [folder / "LICENSE", *folder.glob("THIRD_PARTY_NOTICES.md"), *folder.glob("licenses/**/*")]:
        if path.is_file():
            files[f"notices/{package}-{version}/{path.relative_to(folder).as_posix()}"] = path.read_bytes()
if not any("named-entities-Python-LICENSE" in name for name in files):
    raise ValueError("Missing character reference data license")
with zipfile.ZipFile(sys.argv[1], "w") as archive:
    for name in sorted(files):
        info = zipfile.ZipInfo("gotipe-table-check/" + name)
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        archive.writestr(info, files[name], compress_type=zipfile.ZIP_DEFLATED)
with zipfile.ZipFile(sys.argv[1]) as archive, tempfile.TemporaryDirectory() as temp:
    archive.extractall(temp)
    for table, code, lines in (("1", 0, "7"), ("2", 1, "12, 13, 14, 15")):
        result = subprocess.run(
            ["node", "table-check.mjs", "fees.md", table, "1", "2"],
            cwd=Path(temp) / "gotipe-table-check", capture_output=True, text=True, timeout=15,
        )
        if (result.returncode != code or result.stderr
                or f"Changed lines: {lines}" not in result.stdout.splitlines()):
            raise ValueError(f"Extracted check failed for table {table}: {result.stderr[:300]}")
