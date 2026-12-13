# デュオトーン(2色の階調)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/duotone-map/build.py
# 組むもの: /obj/duotone_map(geo)の中に grid(ZX 面・4 × 4・81 × 81)
#   → attribwrangle「pattern」(Points・模様の Cd)→ attribwrangle「duotone_map」(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "duotone_map")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(4)
    grid.parm("sizey").set(4)
    grid.parm("rows").set(81)
    grid.parm("cols").set(81)
    pat = geo.createNode("attribwrangle", "pattern")
    pat.setInput(0, grid)
    pat.parm("class").set("point")
    pat.parm("snippet").set(PATTERN)

    w = geo.createNode("attribwrangle", "duotone_map")
    w.setInput(0, pat)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("amount", "Amount", 1, default_value=(1.0,)))
    add_parm(w, hou.FloatParmTemplate("gamma", "Gamma", 1, default_value=(1.0,)))
    add_parm(w, hou.FloatParmTemplate("shadow", "Shadow", 3, default_value=(0.114, 0.165, 0.29)))
    add_parm(w, hou.FloatParmTemplate("highlight", "Highlight", 3, default_value=(0.949, 0.831, 0.573)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    before = pat.geometry().points()
    after = w.geometry().points()
    assert len(before) == len(after) and len(after) > 0, "点の数が合わない"

    sh = (0.114, 0.165, 0.290)
    hi = (0.949, 0.831, 0.573)
    worst = 0.0
    for p in after:
        c = cd(p)
        t = (c[0] - sh[0]) / (hi[0] - sh[0])
        worst = max(worst, abs(c[1] - (sh[1] + t * (hi[1] - sh[1]))), abs(c[2] - (sh[2] + t * (hi[2] - sh[2]))))
    assert worst < 0.02, f"2色の線上に乗っていない (ずれ {worst:.3f})"
    return [f"全点が2色の線上(ずれ最大 {worst:.4f}・gamma 1.0)"]


if __name__ == "__main__":
    for line in run():
        print(line)
