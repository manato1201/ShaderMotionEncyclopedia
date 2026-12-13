# ブルームのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/bloom-threshold/build.py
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

    geo = hou.node("/obj").createNode("geo", "bloom_threshold")
    src = geo.createNode("grid")
    src.parm("orient").set("xy")
    src.parm("sizex").set(3.2)
    src.parm("sizey").set(2.0)
    src.parm("rows").set(64)
    src.parm("cols").set(64)

    w = geo.createNode("attribwrangle", "bloom_threshold")
    w.setInput(0, src)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "threshold", "Threshold", 0.6)
    add_float(w, "strength", "Strength", 0.9)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "Cd" in names, names
    vals = [pt.attribValue("over") for pt in g.points()]
    assert max(vals) > 0.1 and min(vals) == 0.0, "しきい値の上下が分かれていない"
    return ["Cd 属性あり・点の数 " + str(len(g.points()))]


if __name__ == "__main__":
    for line in run():
        print(line)
