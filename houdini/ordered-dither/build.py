# 網点・ディザのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/ordered-dither/build.py
# 組むもの: /obj/ordered_dither(geo)の中に grid(ZX 面・68 × 68 点)
#   → attribwrangle「pixels」(Points。画素の番号 ix・iy と、17 段の明るさの帯 f@lum)→ attribwrangle「dither」(Points・snippet.vex)
# 確かめ方: 明るさ k/16 の 4×4 の升目では、白の点がちょうど k 個になる(Bayer 行列の性質)。
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))

PIXELS = """
// 画素の番号と、4 列ごとに 1/16 ずつ明るくなる帯
i@ix = int(rint((@P.x + 3.35) / 0.1));
i@iy = int(rint((@P.z + 3.35) / 0.1));
f@lum = min(floor(i@ix / 4) / 16.0, 1.0);
"""


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "ordered_dither")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(6.7)
    grid.parm("sizey").set(6.7)
    grid.parm("rows").set(68)
    grid.parm("cols").set(68)
    px = geo.createNode("attribwrangle", "pixels")
    px.setInput(0, grid)
    px.parm("class").set("point")
    px.parm("snippet").set(PIXELS)
    w = geo.createNode("attribwrangle", "dither")
    w.setInput(0, px)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "levels", "Levels", 2.0)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    g = w.geometry()
    ixs = {p.attribValue("ix") for p in g.points()}
    assert min(ixs) == 0 and max(ixs) == 67, (min(ixs), max(ixs))
    blocks = {}
    for p in g.points():
        bx, by = p.attribValue("ix") // 4, p.attribValue("iy") // 4
        b = blocks.setdefault((bx, by), [0, 0, p.attribValue("lum")])
        b[0] += 1
        b[1] += int(p.attribValue("dither") > 0.5)
    vals = set()
    for (bx, by), (count, white, lum) in blocks.items():
        assert count == 16, (bx, by, count)
        assert white == round(lum * 16), f"明るさ {lum:.4f} の升目の白が {white} 個(期待 {round(lum * 16)})"
        vals.add(white)
    assert vals == set(range(17)), f"白の数が 0..16 の全部にならない {sorted(vals)}"
    return [f"4×4 の升目 {len(blocks)} 個すべてで、白の点の数 = 明るさ × 16(0〜16 の 17 段がそろう)"]


if __name__ == "__main__":
    for line in run():
        print(line)
