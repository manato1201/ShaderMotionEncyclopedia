# 弾むたびに低くなるノードを組んで cook し、最高点が e の2乗倍ずつ下がることを確かめる(hython で実行)。
#   hython houdini/bounce-energy/build.py
# 組むもの: /obj/bounce_energy(geo)の中に line(1 点)→ attribwrangle(Points・snippet.vex)
#           sphere → copytopoints(球を点の位置へ)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
E, H0, G, LOOP, LIFT_START, RADIUS = 0.72, 1.8, 9.8, 6.0, 5.2, 0.22


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def apex_time(k):
    """k 回目の弾みの最高点の時刻(k=0 は最初の落下の開始)"""
    if k == 0:
        return 0.0
    t = math.sqrt(2 * H0 / G)
    for i in range(1, k):
        t += 2 * math.sqrt(2 * H0 * E ** (2 * i) / G)
    return t + math.sqrt(2 * H0 * E ** (2 * k) / G)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)

    geo = hou.node("/obj").createNode("geo", "bounce_energy")
    line = geo.createNode("add")   # 点を 1 個だけ作る(Line SOP は 2 点以上になる)
    line.parm("points").set(1)
    line.parm("usept0").set(1)

    w = geo.createNode("attribwrangle", "bounce")
    w.setInput(0, line)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for name, label, value in (
        ("restitution", "Restitution", E),
        ("height0", "Height0", H0),
        ("gravity", "Gravity", G),
        ("loop", "Loop", LOOP),
        ("lift_start", "Lift Start", LIFT_START),
        ("radius", "Radius", RADIUS),
    ):
        add_float(w, name, label, value)

    sphere = geo.createNode("sphere")
    sphere.parm("type").set("poly")
    for axis in ("radx", "rady", "radz"):
        sphere.parm(axis).set(RADIUS)
    copy = geo.createNode("copytopoints")
    copy.setInput(0, sphere)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    def state_at(seconds):
        hou.setFrame(seconds * hou.fps() + 1)  # $T = ($F - 1) / $FPS
        w.cook(force=True)
        assert not w.errors(), w.errors()
        points = w.geometry().points()
        assert len(points) == 1
        p = points[0]
        return p.attribValue("height"), p.attribValue("bounce"), p.attribValue("apex")

    # 最高点が毎回 e の2乗倍ずつ下がること
    apexes = []
    for k in range(4):
        height, bounce, apex = state_at(apex_time(k))
        expected = H0 * E ** (2 * k)
        assert bounce == k, f"{k} 回目の最高点で bounce が {bounce}"
        assert abs(apex - expected) < 1e-4, f"{k} 回目の最高点 {apex} が {expected} でない"
        # フレームに丸まる分だけ高さは最高点よりわずかに低い
        assert abs(height - expected) < 0.01, f"{k} 回目の高さ {height} が最高点 {expected} から離れている"
        apexes.append(apex)
    for a, b in zip(apexes, apexes[1:]):
        assert abs(b / a - E * E) < 1e-4, f"最高点の比 {b / a} が e^2 でない"

    height_rest, bounce_rest, _ = state_at(4.5)   # 弾み終わって静止
    assert abs(height_rest) < 1e-4, f"静止していない {height_rest}"
    assert bounce_rest == 16, f"打ち切り回数が合わない {bounce_rest}"
    height_lift, bounce_lift, _ = state_at(5.6)   # 持ち上げの途中(smoothstep の半分)
    assert abs(height_lift - H0 / 2) < 0.01, f"持ち上げ途中の高さが合わない {height_lift}"
    assert bounce_lift == 0, f"持ち上げ中の bounce が合わない {bounce_lift}"
    height_start, _, _ = state_at(0.0)
    height_loop, _, _ = state_at(LOOP)
    assert abs(height_loop - height_start) < 1e-4, "ループの頭と尻が一致しない"

    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    assert len(copy.geometry().prims()) == len(sphere.geometry().prims()), "球がコピーされていない"
    return [
        "最高点 " + " → ".join(f"{a:.2f}" for a in apexes)
        + f"(毎回 e^2={E * E:.2f}倍)・t=4.5 で静止・t=5.6 で持ち上げ途中 {height_lift:.2f}・ループ一致"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
