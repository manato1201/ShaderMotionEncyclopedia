# トライプラナーのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/triplanar-mapping/build.py
# 組むもの: /obj/triplanar_mapping(geo)の中に sphere(polymesh)→ normal(点)→ attribwrangle(Points・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def add_parm(node, template):
    ptg = node.parmTemplateGroup()
    ptg.append(template)
    node.setParmTemplateGroup(ptg)


def mean_max(node):
    pts = node.geometry().points()
    return sum(max(p.attribValue("tri_w")) for p in pts) / len(pts)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "triplanar_mapping")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(48)
    sphere.parm("cols").set(64)
    normal = geo.createNode("normal")
    normal.setInput(0, sphere)
    normal.parm("type").set("typepoint")

    w = geo.createNode("attribwrangle", "triplanar")
    w.setInput(0, normal)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("sharp", "Sharpness", 1, default_value=(4.0,)))
    add_parm(w, hou.FloatParmTemplate("scale", "Scale", 1, default_value=(2.4,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert all(n in names for n in ("tri_w", "rock", "Cd")), names
    pts = g.points()
    # 重みの合計はどの点でも 1
    worst = max(abs(sum(p.attribValue("tri_w")) - 1.0) for p in pts)
    assert worst < 1e-5, worst
    # 真上の点は Y の投影だけ、XY の 45° の点は X と Y が半々
    top = max(pts, key=lambda p: p.position()[1])
    assert top.attribValue("tri_w")[1] > 0.99, top.attribValue("tri_w")
    diag = max(pts, key=lambda p: hou.Vector3(p.attribValue("N")).dot(hou.Vector3(1, 1, 0).normalized()))
    dw = diag.attribValue("tri_w")
    assert abs(dw[0] - dw[1]) < 0.1 and dw[2] < 0.1, dw
    # 鋭さを上げると、1 方向に寄る(重みの最大の平均が上がる)
    m4 = mean_max(w)
    w.parm("sharp").set(12.0)
    w.cook(force=True)
    m12 = mean_max(w)
    assert m12 > m4, (m4, m12)
    return [f"重みの合計の誤差 {worst:.1e}・真上 w.y {top.attribValue('tri_w')[1]:.3f}・45° の点 ({dw[0]:.2f}, {dw[1]:.2f}, {dw[2]:.2f})・最大の重みの平均 sharp 4/12 = {m4:.3f}/{m12:.3f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
