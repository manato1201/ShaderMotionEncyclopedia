# 法線マップ(凹凸の見せかけ)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/normal-map-bump/build.py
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

    geo = hou.node("/obj").createNode("geo", "normal_map_bump")
    src = geo.createNode("grid")
    src.parm("sizex").set(1.0)
    src.parm("sizey").set(1.0)
    src.parm("rows").set(24)
    src.parm("cols").set(24)
    w = geo.createNode("attribwrangle", "shade")
    w.setInput(0, src)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "on", "On", 1.0)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "N" in names and "Cd" in names, names
    tilts = [1.0 - pt.attribValue("N")[1] for pt in g.points()]
    assert max(tilts) > 0.05, f"法線が傾いていない (最大 {max(tilts)})"
    w.parm("on").set(0.0)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    flat = [1.0 - pt.attribValue("N")[1] for pt in w.geometry().points()]
    assert max(flat) < 1e-6, "off で法線が傾いている"

    return [f"法線の傾き最大 on/off = {max(tilts):.3f}/{max(flat):.3f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
