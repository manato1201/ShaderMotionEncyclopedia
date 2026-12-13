# モーションブラー(動きの尾)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/motion-blur-trails/build.py
# 組むもの: /obj/motion_blur_trails(geo)の中に grid(ZX 面・4 × 4・161 × 161)
#   → attribwrangle「pattern」(Points・模様の Cd)→ attribwrangle「motion_blur_trails」(Points・snippet.vex)
import os
import statistics

import hou

HERE = os.path.dirname(os.path.abspath(__file__))

PATTERN = """
float v = @P.x > 0.0 ? 1.0 : 0.0;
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

    geo = hou.node("/obj").createNode("geo", "motion_blur_trails")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(4)
    grid.parm("sizey").set(4)
    grid.parm("rows").set(161)
    grid.parm("cols").set(161)
    pat = geo.createNode("attribwrangle", "pattern")
    pat.setInput(0, grid)
    pat.parm("class").set("point")
    pat.parm("snippet").set(PATTERN)

    w = geo.createNode("attribwrangle", "motion_blur_trails")
    w.setInput(0, pat)
    w.setInput(1, pat)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("dir", "Dir", 3, default_value=(1.0, 0.0, 0.0)))
    add_parm(w, hou.FloatParmTemplate("length", "Length", 1, default_value=(0.64,)))
    add_parm(w, hou.IntParmTemplate("samples", "Samples", 1, default_value=(12,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    before = pat.geometry().points()
    after = w.geometry().points()
    assert len(before) == len(after) and len(after) > 0, "点の数が合わない"

    mid = [p for p in after if 0.1 < cd(p)[0] < 0.9]
    assert len(mid) > 100, f"境目に中間の明るさができていない ({len(mid)} 点)"
    far_r = [cd(p)[0] for p in after if p.position()[0] > 1.5]
    far_l = [cd(p)[0] for p in after if p.position()[0] < -0.5]
    assert min(far_r) > 0.99 and max(far_l) < 0.01, "遠い所まで尾が伸びている"
    return [f"境目の中間の点 {len(mid)} 個・遠方は不変(length 0.64・12 点)"]


if __name__ == "__main__":
    for line in run():
        print(line)
