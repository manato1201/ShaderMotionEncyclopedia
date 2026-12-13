# 灯台の回る光のノードを組んで cook し、通過時の最大・反対側の暗さ・循環を確かめる(hython で実行)。
#   hython houdini/lighthouse-beam/build.py
# 組むもの: /obj/lighthouse_beam(geo)の中に python(円周上の 36 点)→ attribwrangle(Points・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
N, RADIUS = 36, 4.2
LOOP = 8.0

# 円周上に N 点を並べる Python SOP の中身。点 0 は +X、点 N/4 は +Z、点 N/2 は -X
POINTS_CODE = f"""
import math
geo = hou.pwd().geometry()
for i in range({N}):
    a = 2.0 * math.pi * i / {N}
    p = geo.createPoint()
    p.setPosition(({RADIUS} * math.cos(a), 0.0, {RADIUS} * math.sin(a)))
"""


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)

    geo = hou.node("/obj").createNode("geo", "lighthouse_beam")
    points = geo.createNode("python", "ring_points")
    points.parm("python").set(POINTS_CODE)

    w = geo.createNode("attribwrangle", "beam")
    w.setInput(0, points)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "loop", "Loop", LOOP)
    add_float(w, "on", "On", 1.0)
    w.setDisplayFlag(True)

    def brightness_at(seconds):
        hou.setFrame(seconds * hou.fps() + 1)  # $T = ($F - 1) / $FPS
        w.cook(force=True)
        assert not w.errors(), w.errors()
        vals = [p.attribValue("brightness") for p in w.geometry().points()]
        assert len(vals) == N
        assert all(0.0 <= v <= 1.0 for v in vals), vals
        return vals

    at0 = brightness_at(0.0)          # 束は +X(点 0)を向く
    at2 = brightness_at(LOOP / 4)     # 束は +Z(点 N/4)を向く
    at_loop = brightness_at(LOOP)     # 1 回転して頭に戻る
    assert at0[0] > 0.999, f"通過時の点 0 が最大でない {at0[0]}"
    assert at0[N // 2] < 1e-6, f"反対側が暗くない {at0[N // 2]}"
    assert at2[N // 4] > 0.999, f"t={LOOP / 4:g} で点 {N // 4} が最大でない {at2[N // 4]}"
    assert at2[0] < 1e-6, f"t={LOOP / 4:g} で点 0 が暗くない {at2[0]}"
    assert max(abs(a - b) for a, b in zip(at0, at_loop)) < 1e-4, "ループの頭と尻が一致しない"
    return [
        f"点 {N} 個・t=0 で点 0 が {at0[0]:.3f}・反対側 {at0[N // 2]:.2e}"
        f"・t={LOOP / 4:g} で点 {N // 4} が {at2[N // 4]:.3f}・t={LOOP:g} で頭に一致"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
