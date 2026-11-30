# トゥーンの段階陰影のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/toon-ramp/build.py
# 組むもの: /obj/toon_ramp(geo)の中に sphere(polymesh)→ normal(点)→ attribwrangle(Points・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def add_parm(node, template):
    ptg = node.parmTemplateGroup()
    ptg.append(template)
    node.setParmTemplateGroup(ptg)


def levels(node):
    return sorted({round(p.attribValue("toon"), 2) for p in node.geometry().points()})


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "toon_ramp")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(64)
    sphere.parm("cols").set(96)
    normal = geo.createNode("normal")
    normal.setInput(0, sphere)
    normal.parm("type").set("typepoint")

    w = geo.createNode("attribwrangle", "toon")
    w.setInput(0, normal)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("light_dir", "Light Direction", 3, default_value=(-0.5, 0.6, 0.6)))
    add_parm(w, hou.FloatParmTemplate("steps", "Steps", 1, default_value=(3.0,)))
    add_parm(w, hou.FloatParmTemplate("edge_soft", "Edge Soft", 1, default_value=(0.0,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    names = [a.name() for a in w.geometry().pointAttribs()]
    assert "toon" in names and "ndl" in names and "Cd" in names, names

    # ぼかし 0: 段の値は 3 つだけ(0 / 0.5 / 1)
    l3 = levels(w)
    assert l3 == [0.0, 0.5, 1.0], f"3 段になっていない {l3}"
    # 段の数を 5 にすると 5 つ
    w.parm("steps").set(5.0)
    w.cook(force=True)
    l5 = levels(w)
    assert len(l5) == 5, f"5 段になっていない {l5}"
    # ぼかしを入れると境目に中間の値が出る(段の数より値の種類が増える)
    w.parm("steps").set(3.0)
    w.parm("edge_soft").set(0.05)
    w.cook(force=True)
    soft = levels(w)
    assert len(soft) > 3, f"ぼかしで中間の値が出ない {soft}"
    # 光の真正面の点は一番明るい段、裏側は 0
    g = w.geometry()
    L = hou.Vector3(-0.5, 0.6, 0.6).normalized()
    best = max(g.points(), key=lambda p: hou.Vector3(p.attribValue("N")).dot(L))
    worst = min(g.points(), key=lambda p: hou.Vector3(p.attribValue("N")).dot(L))
    assert best.attribValue("toon") > 0.99 and worst.attribValue("toon") < 0.01
    return [f"段の値 steps 3 = {l3}・steps 5 = {len(l5)} 種・ぼかし 0.05 で {len(soft)} 種・光の正面 1 / 裏 0"]


if __name__ == "__main__":
    for line in run():
        print(line)
