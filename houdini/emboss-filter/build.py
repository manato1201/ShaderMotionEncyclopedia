# エンボス(浮き彫り)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/emboss-filter/build.py
# 組むもの: /obj/emboss_filter(geo)の中に grid(ZX 面・4 × 4・161 × 161)
#   → attribwrangle「pattern」(Points・模様の Cd)→ attribwrangle「emboss_filter」(Points・snippet.vex)
import os
import statistics

import hou

HERE = os.path.dirname(os.path.abspath(__file__))

PATTERN = """
float v = length(set(@P.x, @P.z)) < 1.0 ? 1.0 : 0.0;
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

    geo = hou.node("/obj").createNode("geo", "emboss_filter")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(4)
    grid.parm("sizey").set(4)
    grid.parm("rows").set(161)
    grid.parm("cols").set(161)
    pat = geo.createNode("attribwrangle", "pattern")
    pat.setInput(0, grid)
    pat.parm("class").set("point")
    pat.parm("snippet").set(PATTERN)

    w = geo.createNode("attribwrangle", "emboss_filter")
    w.setInput(0, pat)
    w.setInput(1, pat)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("strength", "Strength", 1, default_value=(1.2,)))
    add_parm(w, hou.FloatParmTemplate("base_mix", "Base Mix", 1, default_value=(0.2,)))
    add_parm(w, hou.FloatParmTemplate("step", "Step", 1, default_value=(0.0125,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    before = pat.geometry().points()
    after = w.geometry().points()
    assert len(before) == len(after) and len(after) > 0, "点の数が合わない"

    w.parm("base_mix").set(0.0)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    vals = [cd(p)[0] for p in w.geometry().points()]
    assert max(vals) > 0.65 and min(vals) < 0.35, f"明暗の両側が出ていない ({min(vals):.2f}..{max(vals):.2f})"
    assert abs(statistics.mean(vals) - 0.5) < 0.1, f"平均が灰色からずれた ({statistics.mean(vals):.3f})"
    return [f"円の縁で {min(vals):.2f}..{max(vals):.2f}・平均 {statistics.mean(vals):.3f}(strength 1.2)"]


if __name__ == "__main__":
    for line in run():
        print(line)
