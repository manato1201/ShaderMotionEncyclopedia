# 滝のシート(流れる縦の筋の幕)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/waterfall-sheet/build.py
# 組むもの: /obj/waterfall_sheet(geo)の中に grid(ZX 面・1.5 × 2.5・61 × 101)→ attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "waterfall_sheet")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(1.5)
    grid.parm("sizey").set(2.5)
    grid.parm("rows").set(61)
    grid.parm("cols").set(101)
    w = geo.createNode("attribwrangle", "flow")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "phase", "Phase", 0.0)
    add_float(w, "flow", "Flow", 1.0)
    w.setDisplayFlag(True)

    def values():
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "value" in names and "Cd" in names, names
        return [p.attribValue("value") for p in g.points()]

    vals = values()
    assert max(vals) > 0.9 and min(vals) < 0.1, f"筋の明暗が弱い ({min(vals):.2f}〜{max(vals):.2f})"
    w.parm("flow").set(0.0)
    w.parm("phase").set(3.14159265)
    stopped = values()
    w.parm("phase").set(0.0)
    base = values()
    assert max(abs(a - b) for a, b in zip(stopped, base)) < 1e-5, "flow 0 でも筋が動く"
    return [f"筋の明るさ {min(vals):.2f}〜{max(vals):.2f}・flow 0 で停止・{len(vals)} 点"]


if __name__ == "__main__":
    for line in run():
        print(line)
