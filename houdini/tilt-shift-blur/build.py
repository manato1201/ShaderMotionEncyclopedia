# チルトシフト(ミニチュア風ぼかし)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/tilt-shift-blur/build.py
# 組むもの: /obj/tilt_shift_blur(geo)の中に grid(ZX 面・4 × 4・161 × 161)
#   → attribwrangle「pattern」(Points・模様の Cd)→ attribwrangle「tilt_shift_blur」(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "tilt_shift_blur")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(4)
    grid.parm("sizey").set(4)
    grid.parm("rows").set(161)
    grid.parm("cols").set(161)
    pat = geo.createNode("attribwrangle", "pattern")
    pat.setInput(0, grid)
    pat.parm("class").set("point")
    pat.parm("snippet").set(PATTERN)

    w = geo.createNode("attribwrangle", "tilt_shift_blur")
    w.setInput(0, pat)
    w.setInput(1, pat)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("focus_z", "Focus Z", 1, default_value=(0.0,)))
    add_parm(w, hou.FloatParmTemplate("band", "Band", 1, default_value=(0.64,)))
    add_parm(w, hou.FloatParmTemplate("step", "Step", 1, default_value=(0.05,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    before = pat.geometry().points()
    after = w.geometry().points()
    assert len(before) == len(after) and len(after) > 0, "点の数が合わない"

    center_b = [cd(p)[0] for p in before if abs(p.position()[2]) < 0.5]
    center_a = [cd(p)[0] for p in after if abs(p.position()[2]) < 0.5]
    edge_b = [cd(p)[0] for p in before if abs(p.position()[2]) > 1.7]
    edge_a = [cd(p)[0] for p in after if abs(p.position()[2]) > 1.7]
    assert max(abs(a - b) for a, b in zip(center_a, center_b)) < 1e-4, "帯の中が変わった"
    assert statistics.pstdev(edge_a) < statistics.pstdev(edge_b) * 0.7, "端がぼけていない"
    return [f"帯の中は不変・端のばらつき {statistics.pstdev(edge_b):.3f} -> {statistics.pstdev(edge_a):.3f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
