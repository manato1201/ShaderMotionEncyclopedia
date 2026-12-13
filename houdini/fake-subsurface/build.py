# 疑似の透過光のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/fake-subsurface/build.py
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

    geo = hou.node("/obj").createNode("geo", "fake_subsurface")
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
    assert "trans" in names and "Cd" in names, names
    vals = [pt.attribValue("trans") for pt in g.points()]
    assert max(vals) > 0.1, f"透過光が出ていない (最大 {max(vals)})"
    w.parm("on").set(0.0)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    off = [pt.attribValue("trans") for pt in w.geometry().points()]
    assert max(off) == 0.0, "off で透過光が残っている"

    return [f"trans 最大 on/off = {max(vals):.2f}/{max(off):.2f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
