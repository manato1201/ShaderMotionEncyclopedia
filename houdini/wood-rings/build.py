# 木目のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/wood-rings/build.py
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

    geo = hou.node("/obj").createNode("geo", "wood_rings")
    src = geo.createNode("sphere")
    src.parm("type").set("polymesh")
    src.parm("rows").set(48)
    src.parm("cols").set(64)
    w = geo.createNode("attribwrangle", "wood_rings")
    w.setInput(0, src)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "ring_freq", "Ring Freq", 55.0)
    add_float(w, "warp", "Warp", 0.12)
    add_float(w, "noise_scale", "Noise Scale", 2.6)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "ring" in names and "Cd" in names, names
    vals = [pt.attribValue("ring") for pt in g.points()]
    assert vals and max(vals) > min(vals), "ring にばらつきがない"
    return [f"点 {len(vals)} 個・属性 ring/Cd あり・ring の範囲 {min(vals):.3f}..{max(vals):.3f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
