# カラーグレーディング(LUT)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/color-grading-lut/build.py
# 組むもの: /obj/color_grading_lut(geo)の中に grid(ZX 面・4 × 4・81 × 81)
#   → attribwrangle「pattern」(Points・模様の Cd)→ attribwrangle「color_grading_lut」(Points・snippet.vex)
import os
import statistics

import hou

HERE = os.path.dirname(os.path.abspath(__file__))

PATTERN = """
float u = clamp((@P.x + 2.0) / 4.0, 0.0, 1.0);
float v = clamp((@P.z + 2.0) / 4.0, 0.0, 1.0);
v@Cd = set(u, v, 1.0 - u);
"""


def add_parm(node, template):
    ptg = node.parmTemplateGroup()
    ptg.append(template)
    node.setParmTemplateGroup(ptg)


def cd(p):
    return p.attribValue("Cd")


def mean_ch(points, ch):
    return statistics.mean(cd(p)[ch] for p in points)


def var_ch(points, ch):
    return statistics.pvariance([cd(p)[ch] for p in points])


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "color_grading_lut")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(4)
    grid.parm("sizey").set(4)
    grid.parm("rows").set(81)
    grid.parm("cols").set(81)
    pat = geo.createNode("attribwrangle", "pattern")
    pat.setInput(0, grid)
    pat.parm("class").set("point")
    pat.parm("snippet").set(PATTERN)

    w = geo.createNode("attribwrangle", "color_grading_lut")
    w.setInput(0, pat)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("amount", "Amount", 1, default_value=(1.0,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    before = pat.geometry().points()
    after = w.geometry().points()
    assert len(before) == len(after) and len(after) > 0, "点の数が合わない"

    diffs = [abs(a - b) for pb, pa in zip(before, after) for a, b in zip(cd(pa), cd(pb))]
    assert max(diffs) > 0.05, "色がほとんど変わっていない"
    w.parm("amount").set(0.0)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    diffs0 = [abs(a - b) for pb, pa in zip(before, w.geometry().points()) for a, b in zip(cd(pa), cd(pb))]
    assert max(diffs0) < 1e-5, "amount 0 で元の色に戻らない"
    return [f"最大の色の変化 {max(diffs):.3f}・amount 0 で元に戻る"]


if __name__ == "__main__":
    for line in run():
        print(line)
