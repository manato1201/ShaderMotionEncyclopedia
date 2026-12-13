# ディテール法線の合成(粗い凹凸+細かい凹凸)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/detail-normal-blend/build.py
# 組むもの: /obj/detail_normal_blend(geo)の中に sphere(polymesh)→ normal(点)→ attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "detail_normal_blend")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(48)
    sphere.parm("cols").set(64)
    normal = geo.createNode("normal")
    normal.setInput(0, sphere)
    normal.parm("type").set("typepoint")

    w = geo.createNode("attribwrangle", "surface")
    w.setInput(0, normal)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("cam_pos", "Camera Position", 3, default_value=(0.0, 0.0, 6.0)))
    add_parm(w, hou.FloatParmTemplate("light_dir", "Light Direction", 3, default_value=(-0.4, 0.75, 0.5)))
    add_parm(w, hou.FloatParmTemplate("on", "On", 1, default_value=(1.0,)))
    add_parm(w, hou.FloatParmTemplate("detail_strength", "Detail Strength", 1, default_value=(0.65,)))
    add_parm(w, hou.FloatParmTemplate("detail_scale", "Detail Scale", 1, default_value=(18.0,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "detail" in names and "Cd" in names and "N" in names, names
    vals = [p.attribValue("detail") for p in g.points()]
    mean_before = sum(vals) / len(vals)
    spread = max(vals) - min(vals)

    w.parm("detail_strength").set(0.1)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    vals_after = [p.attribValue("detail") for p in w.geometry().points()]
    mean_after = sum(vals_after) / len(vals_after)
    assert spread > 0.001 or abs(mean_after - mean_before) > 0.001, (
        "detail に広がりも変化もない")
    return ["detail 最小/最大/平均 = " + format(min(vals), ".3f") + "/" +
            format(max(vals), ".3f") + "/" + format(mean_before, ".3f") +
            "・detail_strength 変更後の平均 " + format(mean_after, ".3f")]


if __name__ == "__main__":
    for line in run():
        print(line)
