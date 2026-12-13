# GGX鏡面反射(粗さで広がるハイライト)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/ggx-specular/build.py
# 組むもの: /obj/ggx_specular(geo)の中に sphere(polymesh)→ normal(点)→ attribwrangle(Points・snippet.vex)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def add_parm(node, template):
    ptg = node.parmTemplateGroup()
    ptg.append(template)
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "ggx_specular")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(48)
    sphere.parm("cols").set(64)
    normal = geo.createNode("normal")
    normal.setInput(0, sphere)
    normal.parm("type").set("typepoint")

    w = geo.createNode("attribwrangle", "lighting")
    w.setInput(0, normal)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("cam_pos", "Camera Position", 3, default_value=(0.4, 1.2, 4.5)))
    add_parm(w, hou.FloatParmTemplate("light_dir", "Light Direction", 3, default_value=(-0.45, 0.72, 0.53)))
    add_parm(w, hou.FloatParmTemplate("on", "On", 1, default_value=(1.0,)))
    add_parm(w, hou.FloatParmTemplate("roughness", "粗さ roughness", 1, default_value=(0.38,)))
    add_parm(w, hou.FloatParmTemplate("f0", "正面の反射率 F0", 1, default_value=(0.04,)))
    add_parm(w, hou.FloatParmTemplate("spec_strength", "鏡面の強さ", 1, default_value=(1.0,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "term" in names and "Cd" in names and "N" in names, names
    terms = [p.attribValue("term") for p in g.points()]
    assert all(math.isfinite(x) for x in terms), "term に有限でない値がある"
    cds = [p.attribValue("Cd") for p in g.points()]
    assert all(math.isfinite(c) for cd in cds for c in cd), "Cd に有限でない値がある"

    # 比較の off でも cook できること
    w.parm("on").set(0.0)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    off_terms = [p.attribValue("term") for p in w.geometry().points()]
    assert all(math.isfinite(x) for x in off_terms), "off の term に有限でない値がある"
    range_on = max(terms) - min(terms)
    range_off = max(off_terms) - min(off_terms)
    assert max(range_on, range_off) > 0.05, f"term の幅が小さい (on {range_on} / off {range_off})"
    return [f"term {min(terms):.3f} .. {max(terms):.3f}・平均 {sum(terms) / len(terms):.3f}(on=1)、off も cook 可"]


if __name__ == "__main__":
    for line in run():
        print(line)
