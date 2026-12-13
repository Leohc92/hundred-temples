"""Build the site's WOFF2 fonts from upstream TTF and OFL files.

Usage: python3 tools/subset_fonts.py <source-directory>
Requires fonttools and brotli. The source files come from the notoserifsc,
notosanssc and baskervville directories of github.com/google/fonts.
"""

import argparse
from pathlib import Path
from shutil import copyfile

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont


def codepoints(files):
    characters = {
        ord(char)
        for file in files
        for char in file.read_text(encoding="utf-8")
        if char.isprintable()
    }
    return characters | set(range(0x20, 0x7F))


def write_subset(source, target, characters, weights):
    with TTFont(source) as font:
        subsetter = subset.Subsetter()
        subsetter.populate(unicodes=characters)
        subsetter.subset(font)
        instantiateVariableFont(font, {"wght": weights}, inplace=True)
        font.flavor = "woff2"
        font.save(target)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sources", type=Path)
    sources = parser.parse_args().sources
    site = Path(__file__).resolve().parents[1]
    target = site / "assets/fonts"
    interface_paths = ("assets/js/config.js", "assets/js/main.js", "content/posts.js", "content/wishlist.js")
    interface = codepoints([*site.glob("*.html"), *(site / name for name in interface_paths)])
    text = interface | codepoints((site / "content/posts").glob("*.md"))
    latin = set(range(0x20, 0x7F)) | set(range(0xA0, 0x100))

    write_subset(sources / "NotoSerifSC[wght].ttf", target / "noto-serif-sc-site.woff2", text, (400, 700))
    write_subset(sources / "NotoSansSC[wght].ttf", target / "noto-sans-sc-ui.woff2", interface, (400, 600))
    write_subset(sources / "Baskervville-Italic[wght].ttf", target / "baskervville-italic.woff2", latin, 400)
    for upstream, local in (("notoserifsc", "noto-serif-sc"), ("notosanssc", "noto-sans-sc"), ("baskervville", "baskervville")):
        copyfile(sources / f"{upstream}-OFL.txt", target / f"{local}-ofl.txt")


if __name__ == "__main__":
    main()
