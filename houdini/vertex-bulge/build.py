# 膨らみの変形のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/vertex-bulge/build.py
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
    geo = hou.node("/obj").createNode("geo", "vertex_bulge")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(48)
    sphere.parm("cols").set(64)
    w = geo.createNode("attribwrangle", "vertex_bulge")
    w.setInput(0, sphere)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "amount", "Amount", 0.35)
    add_float(w, "sigma", "Sigma", 0.55)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "bulge" in names and "Cd" in names, names
    vals = [pt.attribValue("bulge") for pt in g.points()]
    assert max(vals) > 0.3 and min(vals) < 0.05, "膨らみの重みに差がない"
    return [f"点 {len(g.points())}・属性 bulge/Cd あり・押し出し {min(vals):.3f}〜{max(vals):.3f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
