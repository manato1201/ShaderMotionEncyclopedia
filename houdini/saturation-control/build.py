# 彩度の調整のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/saturation-control/build.py
# 組むもの: /obj/saturation_control(geo)の中に grid(ZX 面・4 × 4・81 × 81)
#   → attribwrangle「pattern」(Points・模様の Cd)→ attribwrangle「saturation_control」(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "saturation_control")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(4)
    grid.parm("sizey").set(4)
    grid.parm("rows").set(81)
    grid.parm("cols").set(81)
    pat = geo.createNode("attribwrangle", "pattern")
    pat.setInput(0, grid)
    pat.parm("class").set("point")
    pat.parm("snippet").set(PATTERN)

    w = geo.createNode("attribwrangle", "saturation_control")
    w.setInput(0, pat)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("saturation", "Saturation", 1, default_value=(1.8,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    before = pat.geometry().points()
    after = w.geometry().points()
    assert len(before) == len(after) and len(after) > 0, "点の数が合わない"

    def spread(points):
        return statistics.mean(max(cd(p)) - min(cd(p)) for p in points)
    sb, sa = spread(before), spread(after)
    assert sa > sb * 1.2, f"色の開きが増えていない ({sb:.3f} -> {sa:.3f})"
    w.parm("saturation").set(0.0)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    gray = max(max(cd(p)) - min(cd(p)) for p in w.geometry().points())
    assert gray < 1e-5, "saturation 0 で灰色にならない"
    return [f"色の開きの平均 {sb:.3f} -> {sa:.3f}・0 で灰色(saturation 1.8)"]


if __name__ == "__main__":
    for line in run():
        print(line)
