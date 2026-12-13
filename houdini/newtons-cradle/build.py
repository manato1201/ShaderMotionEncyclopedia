# ニュートンのゆりかごのノードを組んで cook し、端だけが動くことを確かめる(hython で実行)。
#   hython houdini/newtons-cradle/build.py
# 組むもの: /obj/newtons_cradle(geo)の中に line(5 点)→ attribwrangle(Points・snippet.vex)
#           sphere → copytopoints(球を点の位置へ)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
N, SPACING, RADIUS = 5, 0.34, 0.16
AMPLITUDE, PERIOD, STRING_LENGTH, PIVOT_Y = 0.62, 2.0, 1.4, 1.95


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)

    geo = hou.node("/obj").createNode("geo", "newtons_cradle")
    line = geo.createNode("line")
    line.parm("originx").set(-(N - 1) / 2 * SPACING)
    line.parm("dirx").set(1)
    line.parm("diry").set(0)
    line.parm("dist").set((N - 1) * SPACING)
    line.parm("points").set(N)

    w = geo.createNode("attribwrangle", "cradle")
    w.setInput(0, line)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for name, label, value in (
        ("amplitude", "Amplitude", AMPLITUDE),
        ("period", "Period", PERIOD),
        ("spacing", "Spacing", SPACING),
        ("string_length", "String Length", STRING_LENGTH),
        ("pivot_y", "Pivot Y", PIVOT_Y),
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

    def angles_at(seconds):
        hou.setFrame(seconds * hou.fps() + 1)  # $T = ($F - 1) / $FPS
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return [p.attribValue("angle") for p in w.geometry().points()]

    a_start = angles_at(0.0)      # 左端が上がり切った状態
    a_hit = angles_at(0.5)        # 衝突の瞬間(全球が一列)
    a_right = angles_at(1.0)      # 右端が上がり切った状態
    a_mid = angles_at(0.25)       # 左端が落ちている途中
    a_loop = angles_at(6.0)       # ループの尻
    assert len(a_start) == N
    assert abs(a_start[0] + AMPLITUDE) < 1e-4, f"左端が上がり切っていない {a_start}"
    assert all(abs(a) < 1e-4 for a in a_start[1:]), f"左端以外が動いている {a_start}"
    assert all(abs(a) < 1e-4 for a in a_hit), f"衝突時刻に角度が0でない {a_hit}"
    assert abs(a_right[-1] - AMPLITUDE) < 1e-4, f"右端が上がり切っていない {a_right}"
    assert all(abs(a) < 1e-4 for a in a_right[:-1]), f"右端以外が動いている {a_right}"
    expected_mid = -AMPLITUDE * math.cos(math.pi / 4)
    assert abs(a_mid[0] - expected_mid) < 1e-4, f"途中の左端角度が合わない {a_mid}"
    assert all(abs(a) < 1e-4 for a in a_mid[1:]), f"中央・右端が早く動いている {a_mid}"
    assert max(abs(a - b) for a, b in zip(a_loop, a_start)) < 1e-4, "ループの頭と尻が一致しない"

    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    per = len(sphere.geometry().prims())
    total = len(copy.geometry().prims())
    assert total == per * N, f"球が {N} 個コピーされていない ({total} / {per})"
    return [
        f"t=0 で左端 {a_start[0]:.3f}rad・t=0.5 の衝突で全球 0・t=1.0 で右端 {a_right[-1]:.3f}rad、"
        f"中央3個は常に静止・球 {N} 個"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
