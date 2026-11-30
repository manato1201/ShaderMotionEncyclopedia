# フローマップのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/flow-map/build.py
# 組むもの: /obj/flow_map(geo)の中に grid(ZX・4.4 × 4.4)→ attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "flow_map")
    grid = geo.createNode("grid")
    grid.parm("orient").set("zx")
    grid.parm("sizex").set(4.4)
    grid.parm("sizey").set(4.4)
    grid.parm("rows").set(65)
    grid.parm("cols").set(65)

    w = geo.createNode("attribwrangle", "flow")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for name, label, val in (("cycle", "Cycle", 1.5), ("strength", "Strength", 0.6), ("tiling", "Tiling", 3.0), ("radius", "Radius", 2.2)):
        add_float(w, name, label, val)
    w.setDisplayFlag(True)

    hou.setTime(0.3)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert all(n in names for n in ("flow", "phase0", "phase1", "w0", "w1", "uv0", "uv1", "Cd")), names
    pts = g.points()
    assert all(abs(p.position()[1]) < 1e-6 for p in pts), "格子が XZ 平面にない"
    # 流れの長さは 1 以下、台座の中(r < 0.6)は 0
    assert max(hou.Vector3(p.attribValue("flow")).length() for p in pts) <= 1.0 + 1e-5
    inner = max(hou.Vector3(p.attribValue("flow")).length() for p in pts if hou.Vector3(p.position()).length() < 0.58)
    assert inner < 1e-6, inner
    # 輪の上(r ≈ 1.3)では、回る向き(接線)が広がる向き(半径)より強い
    ring = [p for p in pts if abs(hou.Vector3(p.position()).length() - 1.3) < 0.05]
    tang = rad = 0.0
    for p in ring:
        x, _, z = p.position()
        r = math.hypot(x, z)
        fx, _, fz = p.attribValue("flow")
        tang += abs((-z * fx + x * fz) / r)
        rad += abs((x * fx + z * fz) / r)
    assert ring and tang > rad * 1.5, (tang, rad)
    # 2 つの層の重みは合計 1、位相が 0 の瞬間はその層の重みが 0
    for t in (0.0, 0.3, 0.75, 1.2):
        hou.setTime(t)
        w.cook(force=True)
        p = w.geometry().points()[0]
        assert abs(p.attribValue("w0") + p.attribValue("w1") - 1.0) < 1e-6
    hou.setTime(0.0)
    w.cook(force=True)
    p = w.geometry().points()[0]
    w0_at0 = p.attribValue("w0")
    assert w0_at0 < 1e-6 and abs(p.attribValue("phase1") - 0.5) < 1e-6, (w0_at0, p.attribValue("phase1"))
    return [f"流れの長さ ≤ 1・台座の中 0・r 1.3 の輪で接線/半径 = {tang:.1f}/{rad:.1f}・重みの合計 1(4 時刻)・t 0 で w0 = 0・phase1 = 0.5"]


if __name__ == "__main__":
    for line in run():
        print(line)
