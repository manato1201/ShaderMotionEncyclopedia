# フィルムの粒子のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/film-grain/build.py
# 組むもの: /obj/film-grain(geo) の中に sphere(polymesh)→ attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "film-grain")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(48)
    sphere.parm("cols").set(64)

    w = geo.createNode("attribwrangle", "film-grain")
    w.setInput(0, sphere)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "amount", "Amount", 0.14)
    add_float(w, "frame", "Frame", 0.0)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "Cd" in names and "grain" in names, names
    vals = [pt.attribValue("grain") for pt in g.points()]
    assert vals and all(v == v for v in vals), "値に NaN がある"
    return [f"点 {len(vals)} 個・属性 Cd/grain あり・grain の範囲 {min(vals):.3f}..{max(vals):.3f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
