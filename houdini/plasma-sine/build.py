# サインのプラズマのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/plasma-sine/build.py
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

    geo = hou.node("/obj").createNode("geo", "plasma_sine")
    src = geo.createNode("sphere")
    src.parm("type").set("polymesh")
    src.parm("rows").set(48)
    src.parm("cols").set(64)

    w = geo.createNode("attribwrangle", "plasma_sine")
    w.setInput(0, src)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "phase", "Phase", 0.0)
    add_float(w, "scale", "Scale", 3.0)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "Cd" in names, names
    vals = [pt.attribValue("plasma") for pt in g.points()]
    assert min(vals) >= -1.0 and max(vals) <= 1.0, "plasma の値が -1..1 を超えた"
    assert max(vals) - min(vals) > 0.5, "模様の値に幅がない"
    return ["Cd 属性あり・点の数 " + str(len(g.points()))]


if __name__ == "__main__":
    for line in run():
        print(line)
