#!/usr/bin/env python3
"""Keep the nav and footer identical on every page.

Edit partials/header.html or partials/footer.html, then run:
    python3 tools/sync-layout.py
Add --check to only report pages that are out of date (exit code 1, nothing written).

The result is still plain static HTML, so the site needs no build step to deploy and works
without JavaScript. A new page needs the two marker pairs; see any existing page.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PARTS = ("header", "footer")


def main():
    check = "--check" in sys.argv[1:]
    blocks = {n: (ROOT / "partials" / f"{n}.html").read_text().strip("\n") for n in PARTS}
    stale, missing = [], []
    for page in sorted(ROOT.glob("*.html")):
        old = new = page.read_text()
        for name, block in blocks.items():
            pattern = re.compile(rf"(<!-- shared:{name} -->\n).*?(\n<!-- /shared:{name} -->)", re.S)
            new, count = pattern.subn(lambda m: m.group(1) + block + m.group(2), new)
            if count != 1:
                missing.append(f"{page.name}: expected one {name} marker pair, found {count}")
        if new != old:
            stale.append(page.name)
            if not check:
                page.write_text(new)
    for line in missing:
        print(line)
    if stale:
        print(("Out of date: " if check else "Updated: ") + ", ".join(stale))
    elif not missing:
        print("All pages match the shared header and footer.")
    sys.exit(1 if missing or (check and stale) else 0)


if __name__ == "__main__":
    main()
