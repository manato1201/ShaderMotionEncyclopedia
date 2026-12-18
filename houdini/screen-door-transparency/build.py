# ディザ半透明(スクリーンドア)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/screen-door-transparency/build.py
# 組むもの: /obj/screen_door_transparency(geo)の中に grid(ZX 面・4 × 4・81 × 81)
#   → attribwrangle「pattern」(Points・模様の Cd)→ attribwrangle「screen_door_transparency」(Points・snippet.vex)
# 注意: この作業環境には hython がなく、未実行。hython のある環境で verify:houdini を回してから
#       notes.ts の houdini.verified を true にすること。
import os
import statistics

import hou

HERE = os.path.dirname(os.path.abspath(__file__))

PATTERN = """
float u = clamp((@P.x + 2.0) / 4.0, 0.0, 1.0);
float v = clamp((@P.z + 2.0) / 4.0, 0.0, 1.0);
v@Cd = set(u, v, 1.0 - u);
v@N = set(0.0, 1.0, 0.0);
"""


def add_parm(node, template):
    ptg = node.parmTemplateGroup()
    ptg.append(template)
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "screen_door_transparency")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(4)
    grid.parm("sizey").set(4)
    grid.parm("rows").set(81)
    grid.parm("cols").set(81)
    pat = geo.createNode("attribwrangle", "pattern")
    pat.setInput(0, grid)
    pat.parm("class").set("point")
    pat.parm("snippet").set(PATTERN)

    w = geo.createNode("attribwrangle", "screen_door_transparency")
    w.setInput(0, pat)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for name, label, val in (("amount", "Amount", 1.0),
                             ("opacity", "Opacity", 0.45)):
        add_parm(w, hou.FloatParmTemplate(name, label, 1, default_value=(val,)))
    w.setDisplayFlag(True)
    hou.setTime(1.0)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    pts = w.geometry().points()
    assert len(pts) == 81 * 81, len(pts)
    eff = [p.attribValue("effect") for p in pts]
    kept = statistics.mean(1.0 if e > 0.5 else 0.0 for e in eff)
    assert 0.25 < kept < 0.7, kept
    return [f"描かれる点の割合 {kept:.2f}(opacity 0.45)"]


if __name__ == "__main__":
    for line in run():
        print(line)
