# 軌跡のリボン(通った道を帯で残す)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/trail-ribbon/build.py
# 組むもの: /obj/trail_ribbon(geo)の中に grid(ZX 面・4 × 4・61 × 61)→ attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "trail_ribbon")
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
    add_float(w, "span", "Span", 1.8)
    w.setDisplayFlag(True)

    def values():
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "value" in names and "Cd" in names, names
        return [p.attribValue("value") for p in g.points()]

    vals = values()
    assert min(vals) < 0.01 and max(vals) > 0.99, f"古さの範囲がおかしい ({min(vals):.2f}〜{max(vals):.2f})"
    return [f"古さ {min(vals):.2f}〜{max(vals):.2f}・{len(vals)} 点"]


if __name__ == "__main__":
    for line in run():
        print(line)
