# フレネルのリム光のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/fresnel-rim/build.py
# 組むもの: /obj/fresnel_rim(geo)の中に sphere(polymesh)→ normal(点)→ attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "fresnel_rim")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(64)
    sphere.parm("cols").set(96)
    normal = geo.createNode("normal")
    normal.setInput(0, sphere)
    normal.parm("type").set("typepoint")

    w = geo.createNode("attribwrangle", "rim")
    w.setInput(0, normal)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("cam_pos", "Camera Position", 3, default_value=(0.0, 0.0, 6.0)))
    add_parm(w, hou.FloatParmTemplate("light_dir", "Light Direction", 3, default_value=(0.6, 0.6, 0.5)))
    add_parm(w, hou.FloatParmTemplate("power", "Power", 1, default_value=(3.0,)))
    add_parm(w, hou.FloatParmTemplate("strength", "Strength", 1, default_value=(1.6,)))
    add_parm(w, hou.FloatParmTemplate("shadow_bias", "Shadow Bias", 1, default_value=(0.0,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "rim" in names and "Cd" in names and "N" in names, names
    # カメラから見える点(z > 0 の半球)だけで数える。裏側は N·V < 0 で rim = 強さになるが、描画では見えない
    rims = [p.attribValue("rim") for p in g.points() if p.position()[2] > 0]
    # カメラに正対する点(+Z 側の中心)は 0 に近く、輪郭(z ≈ 0)の点は強さに近い
    front = max(g.points(), key=lambda p: p.position()[2]).attribValue("rim")
    edge = [p.attribValue("rim") for p in g.points() if abs(p.position()[2]) < 0.03]
    assert front < 0.01, f"正面の rim が 0 に近くない ({front})"
    assert edge and max(edge) > 1.2, f"輪郭の rim が強さに近くない ({max(edge) if edge else None})"

    # 鋭さを上げると縁は細くなる(rim > 0.5 の点が減る)
    wide = sum(1 for r in rims if r > 0.5)
    w.parm("power").set(8.0)
    w.cook(force=True)
    narrow = sum(1 for p in w.geometry().points() if p.position()[2] > 0 and p.attribValue("rim") > 0.5)
    assert narrow < wide, f"power を上げても縁が細くならない ({wide} → {narrow})"
    return [f"正面 rim {front:.3f}・輪郭 rim 最大 {max(edge):.2f}・rim>0.5 の点 power 3/8 = {wide}/{narrow}"]


if __name__ == "__main__":
    for line in run():
        print(line)
