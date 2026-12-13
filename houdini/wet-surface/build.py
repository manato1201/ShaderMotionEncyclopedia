# 濡れた表面のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/wet-surface/build.py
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
    geo = hou.node("/obj").createNode("geo", "wet_surface")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(48)
    sphere.parm("cols").set(64)
    w = geo.createNode("attribwrangle", "wet_surface")
    w.setInput(0, sphere)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "wetness", "Wetness", 1.0)
    add_float(w, "darken", "Darken", 0.55)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "wet" in names and "roughness" in names and "Cd" in names, names
    rough = [pt.attribValue("roughness") for pt in g.points()]
    assert min(rough) < 0.3 < max(rough), "roughness に幅がない"
    return [f"点 {len(g.points())}・属性 wet/roughness/Cd あり・roughness {min(rough):.2f}〜{max(rough):.2f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
