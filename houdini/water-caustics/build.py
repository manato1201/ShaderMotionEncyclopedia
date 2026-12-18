# 水底の光の網(コースティクス)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/water-caustics/build.py
# 組むもの: /obj/water-caustics(geo) の中に sphere(polymesh)→ attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "water-caustics")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(48)
    sphere.parm("cols").set(64)

    w = geo.createNode("attribwrangle", "water-caustics")
    w.setInput(0, sphere)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "scale", "Scale", 7.0)
    add_float(w, "time", "Time", 0.0)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "Cd" in names and "web" in names, names
    vals = [pt.attribValue("web") for pt in g.points()]
    assert vals and all(v == v for v in vals), "値に NaN がある"
    assert max(vals) - min(vals) > 0.1, "筋と暗い所の差がない"
    return [f"点 {len(vals)} 個・属性 Cd/web あり・web の範囲 {min(vals):.3f}..{max(vals):.3f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
