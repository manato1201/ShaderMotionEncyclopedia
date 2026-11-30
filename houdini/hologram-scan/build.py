# ホログラムのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/hologram-scan/build.py
# 組むもの: /obj/hologram_scan(geo)の中に tube(polymesh・高さ 2)→ normal(点)→ attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "hologram_scan")
    tube = geo.createNode("tube")
    tube.parm("type").set("mesh")
    tube.parm("rad1").set(0.4)
    tube.parm("rad2").set(0.4)
    tube.parm("height").set(2.0)
    tube.parm("ty").set(1.0)
    tube.parm("rows").set(401)
    tube.parm("cols").set(48)
    normal = geo.createNode("normal")
    normal.setInput(0, tube)
    normal.parm("type").set("typepoint")

    w = geo.createNode("attribwrangle", "hologram")
    w.setInput(0, normal)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("cam_pos", "Camera Position", 3, default_value=(0.0, 1.0, 6.0)))
    for name, label, val in (("line_density", "Line Density", 10.0), ("fresnel_power", "Fresnel Power", 2.2),
                             ("loop", "Loop", 6.0), ("height_min", "Height Min", 0.0), ("height_max", "Height Max", 2.0)):
        add_parm(w, hou.FloatParmTemplate(name, label, 1, default_value=(val,)))
    w.setDisplayFlag(True)

    hou.setTime(0.75)   # t/loop = 0.125 → 帯の高さ = 0.25 × 2 = 0.5
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert all(n in names for n in ("lines", "fresnel", "sweep", "glow", "Cd", "Alpha")), names

    # ① 縞: カメラ正面の 1 列を下から上へたどると、高さ 2 に density 10 → 約 20 本の明るい縞がある
    col = sorted((p for p in g.points() if abs(p.position()[0]) < 1e-3 and p.position()[2] > 0), key=lambda p: p.position()[1])
    on = [p.attribValue("lines") > 0.5 for p in col]
    stripes = sum(1 for a, b in zip(on, on[1:]) if b and not a)
    assert 18 <= stripes <= 22, stripes
    # ② フレネル: 正面の点は 0 に近く、真横の点は 0.8 より大きい(カメラは有限の距離なので真横でも N·V は 0 にならない)
    front = col[len(col) // 2].attribValue("fresnel")
    side = [p.attribValue("fresnel") for p in g.points() if abs(p.position()[2]) < 0.01 and abs(p.position()[1] - 1.0) < 0.01]
    assert front < 0.05 and side and max(side) > 0.8, (front, side)
    # ③ 走査の帯: いちばん明るい点の高さが、時刻から決まる帯の高さ 0.5 にある
    peak = max(col, key=lambda p: p.attribValue("sweep")).position()[1]
    assert abs(peak - 0.5) < 0.02, peak
    # 時間が進むと帯が上へ動く
    hou.setTime(1.5)    # → 帯の高さ 1.0
    w.cook(force=True)
    col2 = sorted((p for p in w.geometry().points() if abs(p.position()[0]) < 1e-3 and p.position()[2] > 0), key=lambda p: p.position()[1])
    peak2 = max(col2, key=lambda p: p.attribValue("sweep")).position()[1]
    assert abs(peak2 - 1.0) < 0.02, peak2
    hou.setTime(0.0)
    return [f"縞 {stripes} 本(高さ 2 × 10 本)・fresnel 正面 {front:.3f} / 輪郭 {max(side):.2f}・走査の帯の高さ t 0.75/1.5 = {peak:.2f}/{peak2:.2f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
