# 球と立方体のモーフのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/shape-morph/build.py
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

    geo = hou.node("/obj").createNode("geo", "shape-morph")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(48)
    sphere.parm("cols").set(64)

    w = geo.createNode("attribwrangle", "shape-morph")
    w.setInput(0, sphere)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "morph", "Morph", 0.0)
    w.setDisplayFlag(True)
    def max_abs_x():
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return max(abs(p.position().x()) for p in w.geometry().points())

    x0 = max_abs_x()
    w.parm("morph").set(1.0)
    x1 = max_abs_x()
    assert abs(x0 - 0.58) < 0.02, f"morph 0 の半径が 0.58 でない ({x0})"
    assert abs(x1 - 0.5) < 0.02, f"morph 1 の半辺が 0.5 でない ({x1})"
    return [f"max|x| morph 0/1 = {x0:.3f}/{x1:.3f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
