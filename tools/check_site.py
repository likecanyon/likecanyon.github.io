"""Check a static site and the permanent URLs printed in the CV, offline."""

import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1] / "site"
HOSTS = {"gaozq.tech", "www.gaozq.tech", "likecanyon.github.io"}
# GitHub Pages serves these URLs from a separate repository on the same domain.
EXTERNAL_PAGES = {
    "https://gaozq.tech/Realtime_3D_Earth/",
    "https://gaozq.tech/Realtime_3D_Earth/downloads/Realtime-3D-Earth-Lively.zip",
}
CV_PAGES = (
    "/",
    "/projects/leaphandcuberotation/",
    "/projects/dexterous-bolt-turning/",
    "/projects/exoskeleton-hand-teleoperation/",
    "/projects/ultrasound-end-effector/",
    "/projects/teleoperated-robotic-ultrasound/",
    "/projects/pipet/",
    "/projects/tcp-calibration/",
)
URL_ATTRIBUTES = {"href", "src", "poster", "data-day-map", "data-night-map", "data-clouds"}
CV_FILE = re.compile(r"(?:^|[/_. -])(?:cv|resum[eé]|curriculum[-_ ]vitae)(?=[_. -]).*\.pdf$|简历.*\.pdf$", re.I)


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.anchors = set()
        self.links = []
        self.globes = self.scripts = 0
        self.redirect = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.anchors.add(attrs["id"])
        if tag == "a" and attrs.get("name"):
            self.anchors.add(attrs["name"])
        if tag == "meta" and (attrs.get("http-equiv") or "").lower() == "refresh":
            self.redirect = True
        if tag == "canvas" and "data-day-map" in attrs:
            self.globes += 1
        if tag == "script" and urlsplit(attrs.get("src") or "").path.split("/")[-1] == "earth.js":
            self.scripts += 1
        for attr in sorted(URL_ATTRIBUTES.intersection(attrs)):
            self.links.append((self.getpos()[0], attr, (attrs[attr] or "").strip()))
        for candidate in (attrs.get("srcset") or "").split(","):
            if candidate.strip():
                self.links.append((self.getpos()[0], "srcset", candidate.split()[0]))


def main():
    # Use POSIX strings so even a Windows checkout catches wrong-case links.
    files = {"/" + p.relative_to(ROOT).as_posix(): p for p in ROOT.rglob("*") if p.is_file()}
    pages, anchors, errors = {}, {}, []
    for path, file in sorted(files.items()):
        if CV_FILE.search(path):
            errors.append(f"{path}: keep the CV outside the public site")
        if path.endswith(".svg"):
            anchors[path] = {node.get("id") for node in ElementTree.parse(file).iter() if node.get("id")}
        if path.endswith(".html"):
            page = pages[path] = Page()
            page.feed(file.read_text(encoding="utf-8"))
            page.close()
            anchors[path] = page.anchors
            expected = 1 if path == "/index.html" else 0
            if (page.globes, page.scripts) != (expected, expected):
                errors.append(f"{path}: expected {expected} Earth canvas and script")

    for route in CV_PAGES:
        path = route + "index.html"
        if path not in pages or pages[path].redirect or not files[path].stat().st_size:
            errors.append(f"CV link {route} needs a real page at {path}")

    for path, page in pages.items():
        for line, attr, value in page.links:
            where = f"{path}:{line} {attr}={value[:140]!r}"
            url = urlsplit(urljoin("https://gaozq.tech" + path, value))
            target = unquote(url.path) or "/"
            if CV_FILE.search(target):
                errors.append(f"{where}: CV download")
            elif url.hostname in HOSTS and value not in EXTERNAL_PAGES:
                if target.endswith("/"):
                    target += "index.html"
                elif target not in files and target + "/index.html" in pages:
                    target += "/index.html"
                if not value or target not in files:
                    errors.append(f"{where}: missing local target")
                elif url.fragment and target in anchors and unquote(url.fragment) not in anchors[target]:
                    errors.append(f"{where}: missing anchor in {target}")

    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Checked {len(pages)} pages and {len(CV_PAGES)} CV destinations. All checks passed.")


if __name__ == "__main__":
    main()
