import sys
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote, urljoin, urlsplit


class ExportPage(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.references = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attributes):
        attributes = dict(attributes)
        if attributes.get("id"):
            self.ids.add(attributes["id"])
        if tag in {"a", "area"}:
            reference = attributes.get("href")
        elif tag == "link" and attributes.get("rel") in {"stylesheet", "preload", "modulepreload"}:
            reference = attributes.get("href")
        elif tag in {"img", "script"}:
            reference = attributes.get("src")
        else:
            return

        if reference:
            self.references.append((reference, tag in {"a", "area"}))


def check_export(root, base_path):
    base = base_path.rstrip("/") + "/"
    pages = {path: ExportPage(path) for path in root.rglob("*.html")}
    if root / "index.html" not in pages:
        sys.exit(f"No exported home page in {root}")

    errors = []
    for path, page in sorted(pages.items()):
        route = base + path.relative_to(root).as_posix()
        if path.name == "index.html":
            route = route.removesuffix("index.html")

        for raw, is_navigation in page.references:
            target = urlsplit(urljoin(route, raw))
            if target.scheme or target.netloc:
                continue

            request_path = unquote(target.path)
            if request_path != base.rstrip("/") and not request_path.startswith(base):
                errors.append(f"{route}: {raw} is outside {base}")
                continue

            relative_path = request_path.removeprefix(base)
            destination = root if request_path == base.rstrip("/") else root / relative_path
            if destination.is_dir():
                destination /= "index.html"
            if not destination.is_file() or not destination.resolve().is_relative_to(root):
                errors.append(f"{route}: {raw} points to a missing file")
            elif is_navigation and target.fragment and destination in pages:
                anchor = unquote(target.fragment)
                if anchor != "top" and anchor not in pages[destination].ids:
                    errors.append(f"{route}: {raw} points to a missing anchor")

    if errors:
        sys.exit("\n".join(errors))
    print(f"Checked local navigation and assets on {len(pages)} exported pages.")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("Usage: python3 scripts/check-export.py <export-directory> <base-path>")
    check_export(Path(sys.argv[1]).resolve(), sys.argv[2])
