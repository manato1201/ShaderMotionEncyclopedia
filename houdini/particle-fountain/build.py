# 噴水の粒子(放物線で飛んで落ちる)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/particle-fountain/build.py
# 組むもの: /obj/particle_fountain(geo)の中に grid(ZX 面・4 × 4・61 × 61)→ attribwrangle(Points・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "particle_fountain")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(4)
    grid.parm("sizey").set(4)
    grid.parm("rows").set(61)
    grid.parm("cols").set(61)
    w = geo.createNode("attribwrangle", "flow")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "phase", "Phase", 0.0)
    add_float(w, "height", "Height", 1.0)
    w.setDisplayFlag(True)

    def values():
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "value" in names and "Cd" in names, names
        return [p.attribValue("value") for p in g.points()]

    vals = values()
    assert max(vals) > 0.8, f"噴き上がる高さが小さい ({max(vals):.2f})"
    w.parm("height").set(0.0)
    flat = values()
    assert max(abs(v) for v in flat) < 1e-6, "height 0 で高さが 0 にならない"
    return [f"高さの最大 {max(vals):.2f}m・height 0 で 0・{len(vals)} 点"]


if __name__ == "__main__":
    for line in run():
        print(line)
