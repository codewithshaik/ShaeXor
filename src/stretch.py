"""Draws the site's tall lettering: Barlow Condensed ExtraBold, pulled 1.42x upward.

Baking the stretch into a font keeps headings in normal page flow, with no transforms.
Needs `pip install fonttools brotli`. Writes assets/ShaexorTall.woff2 and assets/icon.svg.
"""
from pathlib import Path
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

ASSETS = Path(__file__).resolve().parent.parent / "assets"
TALL, NARROW = 1.42, .96

font = TTFont(ASSETS / "BarlowCondensed-ExtraBold.ttf")
options = Options()
options.hinting = False
options.layout_features = ["kern", "liga"]
subset = Subsetter(options)
subset.populate(unicodes=[*range(0x20, 0x180), 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026])
subset.subset(font)
glyphs, table, metrics = font.getGlyphSet(), font["glyf"], font["hmtx"]
drawn = {}
for name in font.getGlyphOrder():
    outline, pen = DecomposingRecordingPen(glyphs), TTGlyphPen(None)
    glyphs[name].draw(outline)
    outline.replay(TransformPen(pen, (NARROW, 0, 0, TALL, 0, 0)))
    drawn[name] = pen.glyph()
for name, glyph in drawn.items():
    table[name] = glyph
    glyph.recalcBounds(table)
    metrics[name] = (round(metrics[name][0] * NARROW), getattr(glyph, "xMin", 0) or 0)
cap = round(font["OS/2"].sCapHeight * TALL)
for owner, up, down in ((font["hhea"], "ascent", "descent"), (font["OS/2"], "sTypoAscender", "sTypoDescender")):
    setattr(owner, up, round(cap * 1.04)); setattr(owner, down, -round(cap * .1))
font["hhea"].lineGap = font["OS/2"].sTypoLineGap = 0
font["OS/2"].usWinAscent, font["OS/2"].usWinDescent = round(cap * 1.3), round(cap * .32)
font["OS/2"].sCapHeight = cap
for record in font["name"].names:
    if record.nameID in (1, 3, 4, 6, 16):
        record.string = "ShaexorTall"
font.flavor = "woff2"
font.save(ASSETS / "ShaexorTall.woff2")

# Browser tab icon: the Æ from the name.
tall = font.getGlyphSet()
pen = SVGPathPen(tall)
tall["AE"].draw(pen)
width, scale = tall["AE"].width, 44 / cap
(ASSETS / "icon.svg").write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12"/>'
    f'<path fill="#fff" transform="translate({32 - width * scale / 2:.2f} 54) scale({scale:.5f} {-scale:.5f})" d="{pen.getCommands()}"/></svg>\n')
print("cap height", cap / font["head"].unitsPerEm)
