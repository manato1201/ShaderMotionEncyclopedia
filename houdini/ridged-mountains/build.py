# 稜線の山脈(リジッドノイズ)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/ridged-mountains/build.py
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

    geo = hou.node("/obj").createNode("geo", "ridged_mountains")
    src = geo.createNode("grid")
    src.parm("sizex").set(3.6)
    src.parm("sizey").set(2.5)
    src.parm("rows").set(80)
    src.parm("cols").set(110)
    w = geo.createNode("attribwrangle", "ridged_mountains")
    w.setInput(0, src)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "height", "Height", 0.85)
    add_float(w, "scale", "Scale", 1.6)
    add_float(w, "ridged", "Ridged", 1.0)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "h" in names and "Cd" in names, names
    vals = [pt.attribValue("h") for pt in g.points()]
    assert vals and max(vals) > min(vals), "h にばらつきがない"
    return [f"点 {len(vals)} 個・属性 h/Cd あり・h の範囲 {min(vals):.3f}..{max(vals):.3f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
