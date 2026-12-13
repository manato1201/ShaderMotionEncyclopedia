# 薄膜の虹色のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/iridescent-film/build.py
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
    geo = hou.node("/obj").createNode("geo", "iridescent_film")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(48)
    sphere.parm("cols").set(64)
    w = geo.createNode("attribwrangle", "iridescent_film")
    w.setInput(0, sphere)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "thickness", "Thickness", 2.4)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "Cd" in names and "film_hue" in names, names
    hues = [pt.attribValue("film_hue") for pt in g.points()]
    assert max(hues) - min(hues) > 0.5, "色相が角度で変わっていない"
    return [f"点 {len(g.points())}・属性 Cd/film_hue あり・色相の幅 {max(hues) - min(hues):.2f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
