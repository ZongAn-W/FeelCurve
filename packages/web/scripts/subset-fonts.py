"""Build the small, self-hosted WOFF2 fonts used by the Swiss shell.

The Fontsource packages ship every CJK glyph in each static weight. The site's
copy and interaction demos only need the glyphs present in the web source.
Keep the generated subsets beside the stylesheet so Next fingerprints them.

Usage (from the repository root, with fonttools and brotli installed):
    python packages/web/scripts/subset-fonts.py

When adding new Chinese copy, rerun this script so the new glyphs stay in the
chosen brand faces. Missing glyphs otherwise fall back to the OS CJK font.
"""

from __future__ import annotations

from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[3]
WEB = ROOT / "packages" / "web"
OUT = WEB / "app" / "(swiss)" / "fonts"
SOURCE = ROOT / "node_modules" / "@fontsource"

FONTS = [
    (
        "ibm-plex-sans-sc/files/ibm-plex-sans-sc-chinese-simplified-400-normal.woff2",
        "ibm-plex-sans-sc-400.woff2",
    ),
    (
        "ibm-plex-sans-sc/files/ibm-plex-sans-sc-chinese-simplified-500-normal.woff2",
        "ibm-plex-sans-sc-500.woff2",
    ),
    (
        "ibm-plex-sans-sc/files/ibm-plex-sans-sc-chinese-simplified-600-normal.woff2",
        "ibm-plex-sans-sc-600.woff2",
    ),
    (
        "smiley-sans/files/smiley-sans-chinese-simplified-400-italic.woff2",
        "smiley-sans-400-italic.woff2",
    ),
]

SKIP_PARTS = {"node_modules", ".next", "scripts", "tests"}
SUFFIXES = {".ts", ".tsx", ".js", ".mjs", ".css"}


def site_glyphs() -> str:
    chars = {chr(codepoint) for codepoint in range(0x20, 0x7F)}
    chars.update("\u00a0\u200b\ufeff")
    for path in WEB.rglob("*"):
        if not path.is_file() or path.suffix not in SUFFIXES:
            continue
        if any(part in SKIP_PARTS for part in path.relative_to(WEB).parts):
            continue
        chars.update(path.read_text(encoding="utf-8"))
    return "".join(sorted(c for c in chars if c.isprintable() or c == " "))


def build(source: Path, dest: Path, text: str) -> tuple[int, int, int, int]:
    font = TTFont(source)
    before_bytes = source.stat().st_size
    before_glyphs = len(font.getGlyphOrder())

    options = subset.Options()
    options.flavor = "woff2"
    options.glyph_names = True
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    options.name_legacy = True
    options.notdef_glyph = True
    options.notdef_outline = True
    options.recommended_glyphs = True
    options.layout_features = ["*"]

    subsetter = subset.Subsetter(options=options)
    subsetter.populate(text=text)
    subsetter.subset(font)
    font.flavor = "woff2"
    font.save(dest)
    after_glyphs = len(TTFont(dest).getGlyphOrder())
    return before_bytes, dest.stat().st_size, before_glyphs, after_glyphs


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    text = site_glyphs()
    print(f"Site glyph inventory: {len(text)} characters ({sum(ord(c) > 127 for c in text)} non-ASCII)")
    for relative, filename in FONTS:
        source = SOURCE / relative
        dest = OUT / filename
        before_bytes, after_bytes, before_glyphs, after_glyphs = build(source, dest, text)
        print(
            f"{filename}: {before_bytes:,} -> {after_bytes:,} bytes "
            f"({after_bytes / before_bytes:.1%}); glyphs {before_glyphs:,} -> {after_glyphs:,}"
        )


if __name__ == "__main__":
    main()
