# マットキャップのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/matcap-lookup/build.py
# 組むもの: /obj/matcap_lookup(geo)の中に sphere(polymesh)→ normal(点)→ attribwrangle(Points・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def add_parm(node, template):
    ptg = node.parmTemplateGroup()
    ptg.append(template)
    node.setParmTemplateGroup(ptg)


def lum(c):
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "matcap_lookup")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(64)
    sphere.parm("cols").set(96)
    normal = geo.createNode("normal")
    normal.setInput(0, sphere)
    normal.parm("type").set("typepoint")

    w = geo.createNode("attribwrangle", "matcap")
    w.setInput(0, normal)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("cam_pos", "Camera Position", 3, default_value=(0.0, 0.0, 6.0)))
    add_parm(w, hou.FloatParmTemplate("cam_target", "Camera Target", 3, default_value=(0.0, 0.0, 0.0)))
    add_parm(w, hou.FloatParmTemplate("view_fix", "View Fix", 1, default_value=(0.0,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert all(n in names for n in ("vn", "matcap_uv", "Cd")), names
    pts = g.points()
    # カメラに正対する点は絵の中心、真上を向く点は絵の上端、輪郭の点は絵の縁
    front = max(pts, key=lambda p: p.position()[2])
    fu = front.attribValue("matcap_uv")
    assert abs(fu[0] - 0.5) < 0.02 and abs(fu[1] - 0.5) < 0.02, fu
    topp = max(pts, key=lambda p: p.position()[1])
    assert topp.attribValue("matcap_uv")[1] > 0.98, topp.attribValue("matcap_uv")
    edge = [p for p in pts if abs(p.position()[2]) < 0.02]
    r = max(((p.attribValue("matcap_uv")[0] - 0.5) ** 2 + (p.attribValue("matcap_uv")[1] - 0.5) ** 2) ** 0.5 for p in edge)
    assert 0.48 < r < 0.5, r
    # 主光は左上: 左上を向く点は右下を向く点より明るい
    toward = lambda d: max(pts, key=lambda p: hou.Vector3(p.position()).normalized().dot(hou.Vector3(d).normalized()))
    ul = toward((-0.45, 0.45, 0.77))
    dr = toward((0.45, -0.45, 0.77))
    lu, ld = lum(ul.attribValue("Cd")), lum(dr.attribValue("Cd"))
    assert lu > ld, (lu, ld)
    # カメラを +X へ回すと、絵の中心に来る点も +X 側へ移る(光がカメラに付いてくる)
    w.parm("cam_posx").set(6.0)
    w.parm("cam_posz").set(0.0)
    w.parm("view_fix").set(1.0)
    w.cook(force=True)
    g2 = w.geometry()
    # 裏側(vn.z < 0)の点も xy が中心に来るので、カメラを向く点だけで探す
    center = min((p for p in g2.points() if p.attribValue("vn")[2] > 0), key=lambda p: (p.attribValue("matcap_uv")[0] - 0.5) ** 2 + (p.attribValue("matcap_uv")[1] - 0.5) ** 2)
    assert center.position()[0] > 0.95, center.position()
    return [f"正面の点 uv ({fu[0]:.3f}, {fu[1]:.3f})・輪郭の uv 半径 {r:.3f}・左上/右下の明るさ {lu:.2f}/{ld:.2f}・カメラを +X へ回すと中心の点も +X"]


if __name__ == "__main__":
    for line in run():
        print(line)
