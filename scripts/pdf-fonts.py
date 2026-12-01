"""
Builds the complete EB Garamond faces the fillable PDF falls back to for the letters that are not
in the Latin parts: one font per weight with Latin, Cyrillic, Greek and Vietnamese together, so that a
field whose value mixes them ("Меч +1") can be written, and typed in, with one font.

They are merged from the same @fontsource files the app shows (SIL Open Font License), so the look
does not change. Run it again only when @fontsource/eb-garamond is updated:

    python -m pip install fonttools
    python scripts/pdf-fonts.py
"""

from pathlib import Path

from fontTools.merge import Merger
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "node_modules" / "@fontsource" / "eb-garamond" / "files"
TARGET = ROOT / "src" / "ui" / "print" / "pdf" / "fonts"

# The Latin parts first: where two parts have the same character, the first one wins.
SUBSETS = ["latin", "latin-ext", "cyrillic", "cyrillic-ext", "greek", "greek-ext", "vietnamese"]
# The titles in Cinzel (600 and 700) fall back to the 600: one file less for the service worker to keep.
FACES = ["400-normal", "400-italic", "600-normal"]


def main() -> None:
    TARGET.mkdir(parents=True, exist_ok=True)
    work = TARGET / "_parts"
    work.mkdir(exist_ok=True)
    for face in FACES:
        parts = []
        for subset in SUBSETS:
            # The merger reads plain OpenType files, not WOFF.
            font = TTFont(SOURCE / f"eb-garamond-{subset}-{face}.woff")
            font.flavor = None
            path = work / f"{subset}-{face}.ttf"
            font.save(path)
            parts.append(str(path))
        merged = Merger().merge(parts)
        # WOFF like the other faces: smaller, and kept by the service worker, so the PDF works offline.
        merged.flavor = "woff"
        out = TARGET / f"eb-garamond-{face}.woff"
        merged.save(out)
        print(f"{out.name}: {out.stat().st_size // 1024} KB, {len(merged.getBestCmap())} characters")
    for path in work.iterdir():
        path.unlink()
    work.rmdir()


if __name__ == "__main__":
    main()
