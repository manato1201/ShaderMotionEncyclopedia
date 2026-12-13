# ソラリゼーションのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/solarize-effect/build.py
# 組むもの: /obj/solarize_effect(geo)の中に grid(ZX 面・4 × 4・81 × 81)
#   → attribwrangle「pattern」(Points・模様の Cd)→ attribwrangle「solarize_effect」(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "solarize_effect")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(4)
    grid.parm("sizey").set(4)
    grid.parm("rows").set(81)
    grid.parm("cols").set(81)
    pat = geo.createNode("attribwrangle", "pattern")
    pat.setInput(0, grid)
    pat.parm("class").set("point")
    pat.parm("snippet").set(PATTERN)

    w = geo.createNode("attribwrangle", "solarize_effect")
    w.setInput(0, pat)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("threshold", "Threshold", 1, default_value=(0.5,)))
    add_parm(w, hou.FloatParmTemplate("amount", "Amount", 1, default_value=(1.0,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    before = pat.geometry().points()
    after = w.geometry().points()
    assert len(before) == len(after) and len(after) > 0, "点の数が合わない"

    hi = max(v for p in after for v in cd(p))
    assert hi <= 0.5 + 1e-5, f"0.5 より明るい成分が残っている ({hi:.3f})"
    dark_b = [cd(p) for p in before if max(cd(p)) <= 0.5]
    dark_a = [cd(p) for p in after if max(cd(p)) <= 0.5]
    assert len(dark_b) > 0, "暗い点がない"
    return [f"全成分が 0.5 以下に折り返る(最大 {hi:.3f}・threshold 0.50)"]


if __name__ == "__main__":
    for line in run():
        print(line)
