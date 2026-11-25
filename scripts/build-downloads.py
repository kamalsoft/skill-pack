#!/usr/bin/env python3
"""Zip each listed skill from .github/skills into public/downloads/<skill>.zip, and publish its SKILL.md as public/skill-md/<skill>.md.

Each zip holds one folder named after the skill, with its SKILL.md and bundled files, so unzipping
it into a project's .github/skills/ puts the skill where GitHub Copilot reads it.
"""
import json
import re
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / ".github" / "skills"
OUT = ROOT / "public" / "downloads"
SUMMARY = ROOT / "src" / "data" / "skills.json"


def copy_latest_vsix():
    """The newest .vsix in binary/, copied to public/ so the Install page can offer it."""
    found = [p for p in (ROOT / "binary").glob("skill-pack-*.vsix")]
    newest = max(found, key=lambda p: tuple(int(x) for x in re.findall(r"\d+", p.stem)))
    for old in (ROOT / "public").glob("skill-pack-*.vsix"):
        old.unlink()
    (ROOT / "public" / newest.name).write_bytes(newest.read_bytes())


def main():
    copy_latest_vsix()
    ids = [s["id"] for s in json.loads(SUMMARY.read_text(encoding="utf-8"))]
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*.zip"):
        old.unlink()
    md_out = ROOT / "public" / "skill-md"
    md_out.mkdir(parents=True, exist_ok=True)
    for old in md_out.glob("*.md"):
        old.unlink()
    for skill_id in ids:
        folder = SOURCE / skill_id
        (md_out / f"{skill_id}.md").write_bytes((folder / "SKILL.md").read_bytes())
        with zipfile.ZipFile(OUT / f"{skill_id}.zip", "w", zipfile.ZIP_DEFLATED) as zf:
            for path in sorted(folder.rglob("*")):
                if path.is_file() and "__pycache__" not in path.parts:
                    zf.write(path, f"{skill_id}/{path.relative_to(folder).as_posix()}")
    print(f"Wrote {len(ids)} skill zips to {OUT}")


if __name__ == "__main__":
    main()
