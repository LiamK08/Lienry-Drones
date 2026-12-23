"""Makes the font files of src/fonts from the Fontsource packages in node_modules (src/fonts/README.md).

    pip install fonttools brotli
    python3 scripts/fonts.py

Every letter keeps its shape, its width and its kerning. What goes is what this site never draws, because a phone
waits for these files before its first screen settles:

- PT Serif, regular and italic: its hinting, instructions for coarse screens of twenty years ago that were three
  fifths of each file. Its licence reserves the name for the unmodified font, so the file says Lienry Serif inside.
- Inter: the weights outside 400 to 600, and the layout features no page turns on. Its characters are split in two:
  the ones the site's own words use, which every page loads, and the rest (accented letters, mostly), which load
  only where one is typed or shown. Large light figures and the footer's italic line have small files of their own.
"""
import io
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont, newTable
from fontTools.ttLib.tables import ttProgram
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src/fonts"
SERIF = ROOT / "node_modules/@fontsource/pt-serif/files"
INTER = ROOT / "node_modules/@fontsource-variable/inter/files"

# ASCII, and the marks the site's words use: no-break space, copyright, degree, squared, middle dot, times, the
# dashes, the curly quotes, bullet, ellipsis, euro and minus.
TEXT = [*range(0x20, 0x7F), 0xA0, 0xA9, 0xB0, 0xB2, 0xB7, 0xD7, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x20AC, 0x2212]
FEATURES = ["calt", "ccmp", "kern", "locl", "mark", "mkmk", "tnum"]


def cut(font: TTFont, chars, features, hinting=True) -> TTFont:
    """The font with only these characters and layout features, read back whole so the axes can be cut after it."""
    options = subset.Options()
    options.layout_features = features
    options.name_IDs = ["*"]
    options.notdef_outline = True
    options.hinting = hinting
    cutter = subset.Subsetter(options)
    cutter.populate(unicodes=chars)
    cutter.subset(font)
    font.flavor = None
    whole = io.BytesIO()
    font.save(whole)
    whole.seek(0)
    return TTFont(whole)


def save(font: TTFont, name: str):
    font.flavor = "woff2"
    font.save(OUT / name)
    print(f"{name:24} {(OUT / name).stat().st_size / 1024:5.1f} KB")


def serif(source: str, name: str, style: str):
    font = TTFont(SERIF / source)
    font = cut(font, list(font.getBestCmap()), ["*"], hinting=False)
    # Smooth at every size, with dropout control on: what a font with no instructions of its own asks a screen for.
    font["gasp"] = gasp = newTable("gasp")
    gasp.version, gasp.gaspRange = 1, {0xFFFF: 0x000F}
    font["prep"] = prep = newTable("prep")
    prep.program = ttProgram.Program()
    prep.program.fromAssembly(["PUSHW[]", "511", "SCANCTRL[]", "PUSHB[]", "4", "SCANTYPE[]"])
    names = {1: "Lienry Serif", 2: style, 3: f"Lienry Serif {style}, from PT Serif", 4: f"Lienry Serif {style}", 6: f"LienrySerif-{style}", 16: None, 17: None, 18: None}
    for record in list(font["name"].names):
        if record.nameID in names:
            value = names[record.nameID]
            if value is None:
                font["name"].removeNames(nameID=record.nameID)
            else:
                record.string = value
    save(font, name)


def inter(source: str, name: str, chars, limits):
    save(instancer.instantiateVariableFont(cut(TTFont(INTER / source), chars, FEATURES), limits), name)


if __name__ == "__main__":
    for package in (SERIF, INTER):
        if not package.is_dir():
            sys.exit(f"{package} is not there: run npm install first.")
    serif("pt-serif-latin-400-normal.woff2", "pt-serif-regular.woff2", "Regular")
    serif("pt-serif-latin-400-italic.woff2", "pt-serif-italic.woff2", "Italic")
    upright, italic = "inter-latin-opsz-normal.woff2", "inter-latin-opsz-italic.woff2"
    more = [c for c in TTFont(INTER / upright).getBestCmap() if c > 0x7E and c not in TEXT and c != 0xFEFF]
    inter(upright, "inter-text.woff2", TEXT, {"wght": (400, 600)})
    inter(upright, "inter-more.woff2", more, {"wght": (400, 600)})
    inter(upright, "inter-light.woff2", TEXT, {"wght": 300})
    inter(italic, "inter-italic.woff2", TEXT, {"wght": 400})
    # What globals.css gives the second file as its unicode-range.
    runs = []
    for c in sorted(more):
        if runs and c == runs[-1][1] + 1:
            runs[-1][1] = c
        else:
            runs.append([c, c])
    print("inter-more's range:", ", ".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in runs))
