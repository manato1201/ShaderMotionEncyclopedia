# 布の光沢(逆フレネル)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/fabric-sheen/build.py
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
    geo = hou.node("/obj").createNode("geo", "fabric_sheen")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(48)
    sphere.parm("cols").set(64)
    w = geo.createNode("attribwrangle", "fabric_sheen")
    w.setInput(0, sphere)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "sheen_power", "Sheen Power", 2.5)
    add_float(w, "sheen_amount", "Sheen Amount", 0.9)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "sheen" in names and "Cd" in names, names
    vals = [pt.attribValue("sheen") for pt in g.points()]
    assert max(vals) > 0.5 and min(vals) < 0.1, "sheen に縁と正面の差がない"
    return [f"点 {len(g.points())}・属性 sheen/Cd あり・sheen {min(vals):.2f}〜{max(vals):.2f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
