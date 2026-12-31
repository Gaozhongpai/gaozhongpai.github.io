"""Export the public NDSplat projects into a fresh personal site build."""
import json
from pathlib import Path
import re
from shutil import copyfile, copytree
import sys

source, target = map(Path, sys.argv[1:])
projects = json.loads((source / "tools/projects.json").read_text())
shared = ("css/bulma.min.css", "css/ndsplat-theme.css", "js/ndsplat-nav.js")
if any(p.is_symlink() for p in source.rglob("*")):
    raise ValueError("NDSplat must contain regular files only")

for project in projects:
    path = project["path"]
    if path.startswith("https://"):
        continue
    # Import one top-level directory per local project. Never merge into a guide.
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]*/", path):
        raise ValueError(f"Invalid project directory: {path}")
    out = target / path
    copytree(source / path, out)
    index = out / "index.html"
    text = index.read_text()
    # Install the shared styles and navigation at the old standalone URLs.
    for asset in shared:
        dest = out / "static" / asset
        dest.parent.mkdir(parents=True, exist_ok=True)
        copyfile(source / "assets" / asset, dest)
        text = text.replace("../assets/" + asset, "static/" + asset)
    text = text.replace('class="nd-brand" href="../"', 'class="nd-brand" href="/ndsplat/"')
    if "../assets/" in text or 'href="../"' in text:
        raise ValueError(f"Unresolved NDSplat reference in {index}")
    index.write_text(text)

    for page in out.rglob("index.html"):
        url = "https://gaozhongpai.github.io/" + page.parent.relative_to(target).as_posix() + "/"
        if f'rel="canonical" href="{url}"' not in page.read_text():
            raise ValueError(f"Expected canonical URL {url} in {page}")
        print(url)
