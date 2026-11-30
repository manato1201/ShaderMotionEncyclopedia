# ボロノイのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/voronoi-cells/build.py
# 組むもの: /obj/voronoi_cells(geo)の中に sphere(polymesh)→ attribwrangle(Points・snippet.vex)
import math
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

    geo = hou.node("/obj").createNode("geo", "voronoi_cells")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(96)
    sphere.parm("cols").set(128)

    w = geo.createNode("attribwrangle", "voronoi")
    w.setInput(0, sphere)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for name, label, val in (("scale", "Scale", 3.2), ("jitter", "Jitter", 0.0), ("phase", "Phase", 0.0), ("edge_width", "Edge Width", 0.05)):
        add_float(w, name, label, val)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert all(n in names for n in ("f1", "f2", "edge", "cell", "Cd")), names
    # jitter 0: 特徴点はマスの中心。F1 は「最寄りのマスの中心までの距離」と一致する(格子探索が正しい)
    worst = 0.0
    for p in g.points():
        q = [c * 3.2 for c in p.position()]
        exact = math.sqrt(sum((c - (math.floor(c) + 0.5)) ** 2 for c in q))
        worst = max(worst, abs(exact - p.attribValue("f1")))
    assert worst < 1e-4, worst

    # jitter 0.8: F1 ≤ F2、境目の点と細胞の中の点の両方がある
    w.parm("jitter").set(0.8)
    w.cook(force=True)
    pts = w.geometry().points()
    assert all(p.attribValue("f1") <= p.attribValue("f2") + 1e-6 for p in pts)
    edge = sum(1 for p in pts if p.attribValue("edge") > 0.5)
    inner = sum(1 for p in pts if p.attribValue("edge") < 0.01)
    assert 0 < edge < len(pts) * 0.5 and inner > len(pts) * 0.3, (edge, inner, len(pts))
    a = [p.attribValue("f1") for p in pts]
    # 位相を進めると特徴点が動いて模様が変わり、2π で元に戻る
    w.parm("phase").set(1.5)
    w.cook(force=True)
    b = [p.attribValue("f1") for p in w.geometry().points()]
    moved = max(abs(x - y) for x, y in zip(a, b))
    w.parm("phase").set(2 * math.pi)
    w.cook(force=True)
    c = [p.attribValue("f1") for p in w.geometry().points()]
    back = max(abs(x - y) for x, y in zip(a, c))
    assert moved > 0.05 and back < 1e-4, (moved, back)
    return [f"jitter 0 で F1 と格子の中心までの距離が一致(誤差 {worst:.1e})・境目の点 {edge} / 細胞の中 {inner} / 全 {len(pts)}・phase 1.5 で最大 {moved:.3f} 動き 2π で戻る"]


if __name__ == "__main__":
    for line in run():
        print(line)
