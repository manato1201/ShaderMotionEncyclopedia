# ねじれの変形のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/twist-deform/build.py
# 組むもの: /obj/twist_deform(geo)の中に grid(YZ 面・0.5 × 2.4・49 × 49・角柱の +X の面)→ normal(点)→ attribwrangle(Points・snippet.vex)
#           → 確かめ用に normal(点)をもう 1 つつなぎ、ねじった形から法線を作り直して式の法線と比べる
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def add_parm(node, template):
    ptg = node.parmTemplateGroup()
    ptg.append(template)
    node.setParmTemplateGroup(ptg)


def angle(a, b):
    d = max(-1.0, min(1.0, a.normalized().dot(b.normalized())))
    return math.degrees(math.acos(d))


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "twist_deform")
    # 角柱の +X の面だけを、YZ 面の格子で作る(幅 0.5・高さ 2.4・x = 0.25)
    face = geo.createNode("grid")
    face.parm("orient").set("yz")
    face.parm("sizex").set(0.5)
    face.parm("sizey").set(2.4)
    face.parm("rows").set(49)
    face.parm("cols").set(49)
    face.parm("tx").set(0.25)
    face.parm("ty").set(1.2)
    bb = face.geometry().boundingBox()
    assert abs(bb.minvec()[1]) < 1e-4 and abs(bb.maxvec()[1] - 2.4) < 1e-4 and abs(bb.maxvec()[2] - 0.25) < 1e-4, bb
    n0 = geo.createNode("normal")
    n0.setInput(0, face)
    n0.parm("type").set("typepoint")

    w = geo.createNode("attribwrangle", "twist")
    w.setInput(0, n0)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("twist", "Twist (deg)", 1, default_value=(135.0,)))
    add_parm(w, hou.FloatParmTemplate("height", "Height", 1, default_value=(2.4,)))
    w.setDisplayFlag(True)

    check = geo.createNode("normal", "recompute")
    check.setInput(0, w)
    check.parm("type").set("typepoint")
    check.cook(force=True)
    assert not w.errors(), w.errors()
    assert not check.errors(), check.errors()

    g_formula = w.geometry()
    g_true = check.geometry()
    names = [a.name() for a in g_formula.pointAttribs()]
    assert "rest" in names and "N_rot" in names, names

    # 頂上は 135° 回っている(+X の面の中央の点)
    top = max((p for p in g_formula.points() if abs(p.attribValue("rest")[2]) < 1e-4 and p.attribValue("rest")[0] > 0.249), key=lambda p: p.position()[1])
    tp = top.position()
    top_deg = math.degrees(math.atan2(tp[2], tp[0]))
    assert abs(top_deg - 135.0) < 0.5, f"頂上の角度が 135° でない ({top_deg:.2f})"

    # +X の面の内側の点で、式の法線・回すだけの法線を、作り直した法線と比べる
    fix, rot = [], []
    for pf, pt in zip(g_formula.points(), g_true.points()):
        r = pf.attribValue("rest")
        if abs(r[0] - 0.25) > 1e-4 or abs(r[2]) > 0.17 or not (0.2 < r[1] < 2.2):
            continue
        truth = hou.Vector3(pt.attribValue("N"))
        fix.append(angle(hou.Vector3(pf.attribValue("N")), truth))
        rot.append(angle(hou.Vector3(pf.attribValue("N_rot")), truth))
    assert len(fix) > 50, f"比べた点が少ない ({len(fix)})"
    mf, mr = max(fix), max(rot)
    assert mf < 1.0, f"式の法線が形からずれている(最大 {mf:.2f}°)"
    assert mr > 5 * mf, f"回すだけの法線との差が小さい(確かめになっていない) {mr:.2f}°"
    return [f"頂上 {top_deg:.1f}°・作り直した法線との差の最大 式 {mf:.2f}° / 回すだけ {mr:.2f}°({len(fix)} 点)"]


if __name__ == "__main__":
    for line in run():
        print(line)
