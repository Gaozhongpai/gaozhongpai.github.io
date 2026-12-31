"""Copy legacy download paths into the Pages artifact, leaving all redirects intact."""
from pathlib import Path
from shutil import copyfile
import sys

source, target = map(Path, sys.argv[1:])
projects = ("ddgs", "6dgs", "7dgs", "dgs", "XClipGS", "FactorSplat", "renderfm", "renderfmnext")
for name in projects:
    out = target / name
    for page in (source / name).rglob("index.html"):
        redirect = target / page.relative_to(source)
        expected = "/ndsplat/" + page.parent.relative_to(source).as_posix() + "/"
        if expected not in redirect.read_text():
            raise ValueError(f"Missing redirect for {page}")
    for folder in ("static", "resources", "demo"):
        for file in (source / name / folder).rglob("*"):
            if file.is_file() and file.suffix != ".html":
                dest = target / file.relative_to(source)
                dest.parent.mkdir(parents=True, exist_ok=True)
                copyfile(file, dest)
    for asset in ("css/bulma.min.css", "css/ndsplat-theme.css", "js/ndsplat-nav.js"):
        dest = out / "static" / asset
        dest.parent.mkdir(parents=True, exist_ok=True)
        copyfile(source / "assets" / asset, dest)
    print(name, "ready")
