# ボックスぼかし(均等な平均)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/box-blur/build.py
# 組むもの: /obj/box_blur(geo)の中に grid(ZX 面・4 × 4・161 × 161)
#   → attribwrangle「pattern」(Points・模様の Cd)→ attribwrangle「box_blur」(Points・snippet.vex)
import os
import statistics

import hou

HERE = os.path.dirname(os.path.abspath(__file__))

PATTERN = """
float v = 0.5 + 0.5 * cos(@P.x * 25.0);
v@Cd = set(v, v, v);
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

    geo = hou.node("/obj").createNode("geo", "box_blur")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(4)
    grid.parm("sizey").set(4)
    grid.parm("rows").set(161)
    grid.parm("cols").set(161)
    pat = geo.createNode("attribwrangle", "pattern")
    pat.setInput(0, grid)
    pat.parm("class").set("point")
    pat.parm("snippet").set(PATTERN)

    w = geo.createNode("attribwrangle", "box_blur")
    w.setInput(0, pat)
    w.setInput(1, pat)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.IntParmTemplate("radius", "Radius", 1, default_value=(4,)))
    add_parm(w, hou.FloatParmTemplate("step", "Step", 1, default_value=(0.0125,)))
    add_parm(w, hou.FloatParmTemplate("amount", "Amount", 1, default_value=(1.0,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    before = pat.geometry().points()
    after = w.geometry().points()
    assert len(before) == len(after) and len(after) > 0, "点の数が合わない"

    vb, va = var_ch(before, 0), var_ch(after, 0)
    assert va < vb * 0.7, f"縞のばらつきが減っていない ({vb:.4f} -> {va:.4f})"
    assert abs(mean_ch(after, 0) - mean_ch(before, 0)) < 0.02, "平均の明るさがずれた"
    return [f"縞のばらつき {vb:.4f} -> {va:.4f}・平均はほぼ不変(radius 4)"]


if __name__ == "__main__":
    for line in run():
        print(line)
