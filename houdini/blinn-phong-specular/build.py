# 鏡面反射(Blinn-Phong)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/blinn-phong-specular/build.py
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

    geo = hou.node("/obj").createNode("geo", "blinn_phong_specular")
    src = geo.createNode("sphere")
    src.parm("type").set("polymesh")
    src.parm("rows").set(48)
    src.parm("cols").set(64)
    w = geo.createNode("attribwrangle", "shade")
    w.setInput(0, src)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "on", "On", 1.0)
    add_float(w, "shininess", "Shininess", 64.0)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "spec" in names and "Cd" in names, names
    lit64 = sum(1 for pt in g.points() if pt.attribValue("spec") > 0.05)
    w.parm("shininess").set(8.0)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    lit8 = sum(1 for pt in w.geometry().points() if pt.attribValue("spec") > 0.05)
    assert 0 < lit64 < lit8, f"指数でハイライトの広さが変わっていない ({lit64} / {lit8})"

    return [f"spec>0.05 の点 shininess 64/8 = {lit64}/{lit8}"]


if __name__ == "__main__":
    for line in run():
        print(line)
