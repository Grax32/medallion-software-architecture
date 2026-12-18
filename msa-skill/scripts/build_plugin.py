#!/usr/bin/env python3
"""Build a skills-only plugin ZIP using Python's standard library."""

import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[1]


def main():
    package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    manifest = {
        "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
        **{key: package[key] for key in ("name", "version", "description")},
    }
    codex_manifest = {
        **{key: package[key] for key in ("name", "version", "description")},
        "skills": "./skills/",
        "interface": {
            "displayName": "Medallion Specification Architecture",
            "shortDescription": package["description"],
        },
    }
    skill = ROOT / "msa"
    if not (skill / "SKILL.md").is_file():
        raise SystemExit("Missing msa/SKILL.md")

    files = []
    for path in sorted(skill.rglob("*")):
        relative = path.relative_to(skill)
        if "__pycache__" in relative.parts or path.suffix in {".pyc", ".pyo"} or path.name == ".DS_Store":
            continue
        if path.is_symlink():
            raise SystemExit(f"Cannot package symlink: {relative}")
        if path.is_file():
            files.append((path, Path("skills/msa") / relative))

    output = ROOT / "dist" / f"{package['name']}-{package['version']}.zip"
    output.parent.mkdir(exist_ok=True)
    with ZipFile(output, "w", compression=ZIP_DEFLATED) as archive:
        archive.writestr("plugin.json", json.dumps(manifest, indent=2) + "\n")
        archive.writestr(
            ".codex-plugin/plugin.json", json.dumps(codex_manifest, indent=2) + "\n"
        )
        for path, destination in files:
            archive.write(path, destination.as_posix())
    print(f"Built plugin {output.relative_to(ROOT)} ({len(files) + 2} files)")


if __name__ == "__main__":
    main()
