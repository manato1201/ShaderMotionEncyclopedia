# ガラスを伝う雨滴のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/raindrops-on-glass/build.py
# 組むもの: /obj/raindrops_on_glass(geo)の中に grid(XY 面・2 × 2・33 × 33)→ attribwrangle(Points・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
LOOP = 8.0


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    geo = hou.node("/obj").createNode("geo", "raindrops_on_glass")
    grid = geo.createNode("grid")
    grid.parm("orient").set("xy")
    grid.parm("sizex").set(2)
    grid.parm("sizey").set(2)
    grid.parm("rows").set(33)
    grid.parm("cols").set(33)
    w = geo.createNode("attribwrangle", "effect")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    ptg = w.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate("time", "Time", 1, default_value=(1.0,)))
    ptg.append(hou.FloatParmTemplate("amount", "Amount", 1, default_value=(1.0,)))
    ptg.append(hou.FloatParmTemplate("on", "On", 1, default_value=(1.0,)))
    w.setParmTemplateGroup(ptg)
    w.setDisplayFlag(True)

    def values():
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "value" in names and "Cd" in names, names
        return [p.attribValue("value") for p in g.points()]

    on_vals = values()
    assert all(v == v and abs(v) < 1e6 for v in on_vals), "value に有限でない値がある"
    w.parm("on").set(0.0)
    off_vals = values()
    diff = max(abs(a - b) for a, b in zip(on_vals, off_vals))
    assert diff > 1e-4, "on/off で value が変わらない"
    return [f"on 最大 {max(on_vals):.3f}・off との差 {diff:.3f}・{len(on_vals)} 点"]


if __name__ == "__main__":
    for line in run():
        print(line)
