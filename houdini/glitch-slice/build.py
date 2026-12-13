# 横ずれのグリッチ登場のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/glitch-slice/build.py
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

    geo = hou.node("/obj").createNode("geo", "glitch-slice")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(48)
    sphere.parm("cols").set(32)

    w = geo.createNode("attribwrangle", "glitch-slice")
    w.setInput(0, sphere)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "time", "Time", 0.6)
    add_float(w, "amp", "Amp", 0.0)
    add_float(w, "band", "Band", 0.1667)
    w.setDisplayFlag(True)
    def width_x():
        w.cook(force=True)
        assert not w.errors(), w.errors()
        xs = [p.position().x() for p in w.geometry().points()]
        return max(xs) - min(xs)

    x0 = width_x()
    w.parm("amp").set(0.09)
    x1 = width_x()
    assert x1 > x0 + 0.02, f"amp 0.09 で横に広がっていない ({x0} -> {x1})"
    return [f"横幅 amp 0/0.09 = {x0:.3f}/{x1:.3f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
