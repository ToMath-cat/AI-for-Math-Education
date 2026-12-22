"""Offline integrity check for source snapshots; not a mathematical review."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []
        self.ids = set()
        self.targets = []
        self.canvases = 0
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.add(a["id"])
        if tag in {"a", "link", "script", "img", "iframe"}:
            self.refs += [a[k] for k in ("href", "src") if a.get(k)]
        if a.get("data-target"):
            self.targets.append(a["data-target"])
        self.canvases += tag == "canvas"

def main():
    issues = []
    paths = sorted(ROOT.glob("courses/*/dist/*.html"))
    for path in paths:
        p = Page()
        p.feed(path.read_text(encoding="utf-8"))
        for ref in p.refs:
            u = urlsplit(ref)
            if not u.scheme and not u.netloc and u.path and not (path.parent / u.path).exists():
                issues.append(f"{path.relative_to(ROOT)}: missing {ref}")
        for target in p.targets:
            if target not in p.ids:
                issues.append(f"{path.relative_to(ROOT)}: missing target {target}")
        print(f"{path.relative_to(ROOT)}: {p.canvases} canvas; {len(p.refs)} references")
    ode = ROOT / "courses/ode"
    if (ode / "dist/index.html").read_bytes() != (ode / "ode_ch5_ch6_lab.html").read_bytes():
        issues.append("ODE dist/index.html differs from standalone HTML")
    if len(paths) != 8:
        issues.append(f"Expected 8 HTML entry pages, found {len(paths)}")
    for issue in issues:
        print(issue, file=sys.stderr)
    return bool(issues)

if __name__ == "__main__":
    sys.exit(main())
