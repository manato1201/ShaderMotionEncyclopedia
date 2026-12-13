# ハーフランバートのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/half-lambert/build.py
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

    geo = hou.node("/obj").createNode("geo", "half_lambert")
    src = geo.createNode("sphere")
    src.parm("type").set("polymesh")
    src.parm("rows").set(48)
    src.parm("cols").set(64)
    w = geo.createNode("attribwrangle", "shade")
    w.setInput(0, src)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "on", "On", 1.0)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "diffuse" in names and "Cd" in names, names
    vals_on = [pt.attribValue("diffuse") for pt in g.points()]
    w.parm("on").set(0.0)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    vals_off = [pt.attribValue("diffuse") for pt in w.geometry().points()]
    dark_on = sum(1 for v in vals_on if v <= 0.001)
    dark_off = sum(1 for v in vals_off if v <= 0.001)
    assert dark_on < dark_off, f"影の側の真っ黒な点が減っていない ({dark_on} / {dark_off})"
    assert max(vals_on) > 0.9 and min(vals_on) >= 0.0
    return [f"真っ黒な点 on/off = {dark_on}/{dark_off}・diffuse 最大 {max(vals_on):.2f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
