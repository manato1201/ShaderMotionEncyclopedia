# 拍動する膨らみのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/inflate-pulse/build.py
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

    geo = hou.node("/obj").createNode("geo", "inflate-pulse")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(48)
    sphere.parm("cols").set(64)

    w = geo.createNode("attribwrangle", "inflate-pulse")
    w.setInput(0, sphere)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "amp", "Amp", 0.09)
    add_float(w, "pulse", "Pulse", 0.0)
    w.setDisplayFlag(True)
    def max_radius():
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return max(p.position().length() for p in w.geometry().points())

    r0 = max_radius()
    w.parm("pulse").set(1.0)
    r1 = max_radius()
    assert r1 > r0 + 0.05, f"pulse 1 で膨らんでいない ({r0} -> {r1})"
    return [f"最大半径 pulse 0/1 = {r0:.3f}/{r1:.3f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
