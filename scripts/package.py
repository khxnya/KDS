"""Package a freshly built dist and write a per-file SHA-256 manifest outside it."""
import hashlib
from pathlib import Path
import subprocess
from zipfile import ZIP_STORED, ZipFile, ZipInfo

root = Path(__file__).resolve().parent.parent
commit = subprocess.check_output(["git", "rev-parse", "--short=12", "HEAD"], cwd=root, text=True).strip()
if subprocess.run(["git", "diff", "--quiet", "HEAD", "--"], cwd=root).returncode:
    raise SystemExit("Commit tracked changes before labelling a release.")
if subprocess.check_output(["git", "ls-files", "--others", "--exclude-standard"], cwd=root):
    raise SystemExit("Resolve untracked source files before labelling a release.")
subprocess.run(["npm", "run", "build"], cwd=root, check=True)
out = root / "release"
archive = out / f"KDS-{commit}-host.zip"
manifest = []
with ZipFile(archive, "w") as bundle:
    for file in sorted((root / "dist").iterdir()):
        if not file.is_file() or file.is_symlink():
            raise SystemExit(f"Unexpected build entry: {file.name}")
        data = file.read_bytes()
        entry = ZipInfo(file.name, (1980, 1, 1, 0, 0, 0))
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        entry.compress_type = ZIP_STORED
        bundle.writestr(entry, data)
        manifest.append(f"{hashlib.sha256(data).hexdigest()}  {file.name}")
(archive.with_suffix(".manifest.sha256")).write_text("\n".join(manifest) + "\n", encoding="utf-8")
checksum = f"{hashlib.sha256(archive.read_bytes()).hexdigest()}  {archive.name}\n"
archive.with_suffix(".zip.sha256").write_text(checksum, encoding="utf-8")
print(checksum.strip())
