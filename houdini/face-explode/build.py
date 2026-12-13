# 面ごとに分解のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/face-explode/build.py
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

    geo = hou.node("/obj").createNode("geo", "face-explode")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(18)
    sphere.parm("cols").set(24)

    facet = geo.createNode("facet")
    facet.setInput(0, sphere)
    facet.parm("unique").set(1)

    w = geo.createNode("attribwrangle", "face-explode")
    w.setInput(0, facet)
    w.parm("class").set("primitive")
    w.parm("snippet").set(vex)
    add_float(w, "dist", "Dist", 0.3)
    add_float(w, "progress", "Progress", 0.0)
    w.setDisplayFlag(True)
    def bbox_size():
        w.cook(force=True)
        assert not w.errors(), w.errors()
        bb = w.geometry().boundingBox()
        return bb.sizevec().length()

    s0 = bbox_size()
    w.parm("progress").set(1.0)
    s1 = bbox_size()
    assert s1 > s0 + 0.1, f"progress 1 で広がっていない ({s0} -> {s1})"
    return [f"外接の大きさ progress 0/1 = {s0:.3f}/{s1:.3f}(Facet Unique Points で頂点を分けた)"]


if __name__ == "__main__":
    for line in run():
        print(line)
