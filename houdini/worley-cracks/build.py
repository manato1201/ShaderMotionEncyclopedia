# ひび割れの模様のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/worley-cracks/build.py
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

    geo = hou.node("/obj").createNode("geo", "worley_cracks")
    src = geo.createNode("sphere")
    src.parm("type").set("polymesh")
    src.parm("rows").set(48)
    src.parm("cols").set(64)
    w = geo.createNode("attribwrangle", "worley_cracks")
    w.setInput(0, src)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "cell_scale", "Cell Scale", 3.0)
    add_float(w, "crack_width", "Crack Width", 0.08)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "crack" in names and "Cd" in names, names
    vals = [pt.attribValue("crack") for pt in g.points()]
    assert vals and max(vals) > min(vals), "crack にばらつきがない"
    return [f"点 {len(vals)} 個・属性 crack/Cd あり・crack の範囲 {min(vals):.3f}..{max(vals):.3f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
