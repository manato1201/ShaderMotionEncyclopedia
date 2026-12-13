# 燃える縁で消えるのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/burn-edge/build.py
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

    geo = hou.node("/obj").createNode("geo", "burn_edge")
    src = geo.createNode("sphere")
    src.parm("type").set("polymesh")
    src.parm("rows").set(48)
    src.parm("cols").set(64)
    w = geo.createNode("attribwrangle", "burn_edge")
    w.setInput(0, src)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "progress", "Progress", 0.5)
    add_float(w, "edge_width", "Edge Width", 0.06)
    add_float(w, "char_width", "Char Width", 0.16)
    add_float(w, "noise_scale", "Noise Scale", 2.2)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "burn" in names and "Cd" in names, names
    vals = [pt.attribValue("burn") for pt in g.points()]
    assert vals and max(vals) > min(vals), "burn にばらつきがない"
    return [f"点 {len(vals)} 個・属性 burn/Cd あり・burn の範囲 {min(vals):.3f}..{max(vals):.3f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
