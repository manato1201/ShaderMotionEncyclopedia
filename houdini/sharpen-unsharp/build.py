# アンシャープマスク(輪郭の強調)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/sharpen-unsharp/build.py
# 組むもの: /obj/sharpen_unsharp(geo)の中に grid(ZX 面・4 × 4・161 × 161)
#   → attribwrangle「pattern」(Points・模様の Cd)→ attribwrangle「sharpen_unsharp」(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "sharpen_unsharp")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(4)
    grid.parm("sizey").set(4)
    grid.parm("rows").set(161)
    grid.parm("cols").set(161)
    pat = geo.createNode("attribwrangle", "pattern")
    pat.setInput(0, grid)
    pat.parm("class").set("point")
    pat.parm("snippet").set(PATTERN)

    w = geo.createNode("attribwrangle", "sharpen_unsharp")
    w.setInput(0, pat)
    w.setInput(1, pat)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("amount", "Amount", 1, default_value=(1.6,)))
    add_parm(w, hou.FloatParmTemplate("step", "Step", 1, default_value=(0.025,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    before = pat.geometry().points()
    after = w.geometry().points()
    assert len(before) == len(after) and len(after) > 0, "点の数が合わない"

    vb, va = var_ch(before, 0), var_ch(after, 0)
    assert va > vb * 1.1, f"縞のばらつきが増えていない ({vb:.4f} -> {va:.4f})"
    return [f"縞のばらつき {vb:.4f} -> {va:.4f}(amount 1.6・step 0.025)"]


if __name__ == "__main__":
    for line in run():
        print(line)
