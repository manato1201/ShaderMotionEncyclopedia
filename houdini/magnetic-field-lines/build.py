# 磁力線(双極子の場の線)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/magnetic-field-lines/build.py
# 組むもの: /obj/magnetic_field_lines(geo)の中に grid(ZX 面・4 × 4・61 × 61)→ attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "magnetic_field_lines")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(4)
    grid.parm("sizey").set(4)
    grid.parm("rows").set(61)
    grid.parm("cols").set(61)
    w = geo.createNode("attribwrangle", "flow")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "spread", "Spread", 1.0)
    add_float(w, "phase", "Phase", 0.0)
    w.setDisplayFlag(True)

    def values():
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "value" in names and "Cd" in names, names
        return [p.attribValue("value") for p in g.points()]

    vals = values()
    assert max(vals) > 0.9, f"磁力線が広がっていない ({max(vals):.2f})"
    w.parm("spread").set(0.5)
    small = values()
    assert max(small) < max(vals) * 0.6, "spread を下げても線が縮まない"
    return [f"中心からの距離の最大 {max(vals):.2f}m・spread 0.5 で {max(small):.2f}m・{len(vals)} 点"]


if __name__ == "__main__":
    for line in run():
        print(line)
