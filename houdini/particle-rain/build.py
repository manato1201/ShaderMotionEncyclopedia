# 雨の粒子(風で斜めに落ちる筋)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/particle-rain/build.py
# 組むもの: /obj/particle_rain(geo)の中に grid(ZX 面・4 × 4・61 × 61)→ attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "particle_rain")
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
    add_float(w, "slant", "Slant", 0.55)
    w.setDisplayFlag(True)

    def values():
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "value" in names and "Cd" in names, names
        return [p.attribValue("value") for p in g.points()]

    vals = values()
    assert abs(vals[0] - 0.55) < 1e-6, f"横ずれが slant と違う ({vals[0]})"
    w.parm("slant").set(0.0)
    flat = values()
    assert max(abs(v) for v in flat) < 1e-6, "slant 0 で横ずれが 0 にならない"
    return [f"横ずれ {vals[0]:.2f}m・slant 0 で 0・{len(vals)} 点"]


if __name__ == "__main__":
    for line in run():
        print(line)
