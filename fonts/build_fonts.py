"""Build-time: extract glyph outlines (as cubic SVG paths, y-down, font units) + metrics + pair kerning
from OFL fonts into a compact JSON that Shaper uses to draw and export text as true vector outlines.
Requires fontTools (pip install fonttools). Not needed to *run* Shaper."""
import json, sys
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.varLib import instancer

CHARS = [chr(c) for c in range(0x20, 0x7F)] + [chr(c) for c in range(0xA0, 0x100)] + list("‘’“”–—…•€™")

class CubicPen(BasePen):
    def __init__(self, gs):
        super().__init__(gs); self.d = []
    def f(self, v): return str(int(round(v)))
    def _moveTo(self, p): self.d.append("M%s %s" % (self.f(p[0]), self.f(-p[1])))
    def _lineTo(self, p): self.d.append("L%s %s" % (self.f(p[0]), self.f(-p[1])))
    def _curveToOne(self, a, b, c): self.d.append("C" + " ".join("%s %s" % (self.f(x), self.f(-y)) for x, y in (a, b, c)))
    def _qCurveToOne(self, a, b):
        p0 = self._getCurrentPoint()
        c1 = (p0[0] + 2/3*(a[0]-p0[0]), p0[1] + 2/3*(a[1]-p0[1])); c2 = (b[0] + 2/3*(a[0]-b[0]), b[1] + 2/3*(a[1]-b[1]))
        self._curveToOne(c1, c2, b)
    def _closePath(self): self.d.append("Z")
    def _endPath(self): pass

def kern_pairs(font, glyph_to_char):
    pairs = {}
    if "GPOS" not in font: return pairs
    gpos = font["GPOS"].table
    for lookup in gpos.LookupList.Lookup:
        subs = lookup.SubTable
        for st in subs:
            if lookup.LookupType == 9: st = st.ExtSubTable
            if getattr(st, "LookupType", lookup.LookupType) != 2: continue
            cov = st.Coverage.glyphs
            if st.Format == 1:
                for i, g1 in enumerate(cov):
                    if g1 not in glyph_to_char: continue
                    for pvr in st.PairSet[i].PairValueRecord:
                        g2 = pvr.SecondGlyph
                        v = getattr(pvr.Value1, "XAdvance", 0) if pvr.Value1 else 0
                        if g2 in glyph_to_char and v:
                            pairs.setdefault(glyph_to_char[g1] + glyph_to_char[g2], v)
            elif st.Format == 2:
                cd1 = st.ClassDef1.classDefs; cd2 = st.ClassDef2.classDefs
                for g1 in cov:
                    if g1 not in glyph_to_char: continue
                    c1 = cd1.get(g1, 0)
                    for g2, ch2 in glyph_to_char.items():
                        c2 = cd2.get(g2, 0)
                        rec = st.Class1Record[c1].Class2Record[c2]
                        v = getattr(rec.Value1, "XAdvance", 0) if rec.Value1 else 0
                        if v: pairs.setdefault(glyph_to_char[g1] + ch2, v)
    return pairs

def build(path, out_name, wght=None):
    font = TTFont(path)
    if wght is not None and "fvar" in font:
        font = instancer.instantiateVariableFont(font, {"wght": wght})
    cmap = font.getBestCmap(); gs = font.getGlyphSet(); hmtx = font["hmtx"]
    upm = font["head"].unitsPerEm; hhea = font["hhea"]
    glyphs = {}; g2c = {}
    from fontTools.pens.boundsPen import BoundsPen
    for ch in CHARS:
        gn = cmap.get(ord(ch))
        if not gn: continue
        pen = CubicPen(gs); gs[gn].draw(pen)
        bp = BoundsPen(gs); gs[gn].draw(bp)
        b = bp.bounds
        glyphs[ch] = [hmtx[gn][0], "".join(pen.d), [round(b[0]), round(-b[3]), round(b[2]), round(-b[1])] if b else None]
        g2c[gn] = ch
    kern = {k: v for k, v in kern_pairs(font, g2c).items() if all(0x20 < ord(c) < 0x7F for c in k) and abs(v) >= 8}
    data = {"upm": upm, "asc": hhea.ascent, "desc": hhea.descent, "glyphs": glyphs, "kern": kern}
    json.dump(data, open(out_name, "w"), separators=(",", ":"), ensure_ascii=False)
    print(out_name, len(glyphs), "glyphs", len(kern), "kern pairs")

OFL = "/usr/share/fonts/truetype/google-fonts/ofl/"
build(OFL + "montserrat/Montserrat[wght].ttf", "sans.json", wght=700)
build(OFL + "crimsontext/CrimsonText-Bold.ttf", "serif.json")
