# ピクセル化して消えるのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/pixel-dissolve/build.py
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

    geo = hou.node("/obj").createNode("geo", "pixel-dissolve")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(48)
    sphere.parm("cols").set(64)

    w = geo.createNode("attribwrangle", "pixel-dissolve")
    w.setInput(0, sphere)
    w.parm("class").set("primitive")
    w.parm("snippet").set(vex)
    add_float(w, "progress", "Progress", 0.5)
    add_float(w, "cell", "Cell", 0.09)
    w.setDisplayFlag(True)
    base = len(sphere.geometry().prims())
    counts = {}
    for p in (0.0, 0.5, 1.0):
        w.parm("progress").set(p)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        counts[p] = len(w.geometry().prims())
    assert counts[0.0] == base, f"progress 0 で面が消えた ({counts[0.0]} / {base})"
    assert 0 < counts[0.5] < base, f"progress 0.5 で一部だけ消えていない ({counts[0.5]} / {base})"
    assert counts[1.0] == 0, f"progress 1 で面が残った ({counts[1.0]})"
    return [f"面の数 progress 0/0.5/1 = {counts[0.0]}/{counts[0.5]}/{counts[1.0]}(元 {base})"]


if __name__ == "__main__":
    for line in run():
        print(line)
