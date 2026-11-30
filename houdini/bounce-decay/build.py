# 弾んで止まるラングルを組んで cook し、頂点の高さが h0·e^(2n) で縮むこと・止まる時刻を確かめる(hython で実行)。
#   hython houdini/bounce-decay/build.py
# 組むもの: /obj/bounce_decay(geo)の中に line(X 方向に 4 点)→ attribwrangle(Points・snippet.vex)
#           sphere → copytopoints(球を点の位置へ)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
N, H0, G, START, EMIN, ESTEP = 4, 1.6, 9.8, 0.3, 0.45, 0.15


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    geo = hou.node("/obj").createNode("geo", "bounce_decay")
    line = geo.createNode("line")
    line.parm("originx").set(-1.05)
    line.parm("dirx").set(1)
    line.parm("diry").set(0)
    line.parm("dist").set(2.1)
    line.parm("points").set(N)
    w = geo.createNode("attribwrangle", "bounce")
    w.setInput(0, line)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for name, label, v in (("height", "Height", H0), ("gravity", "Gravity", G), ("start", "Start", START),
                           ("e_min", "E Min", EMIN), ("e_step", "E Step", ESTEP)):
        add_float(w, name, label, v)
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    for a in "xyz":
        sphere.parm("rad" + a).set(0.12)
    copy = geo.createNode("copytopoints")
    copy.setInput(0, sphere)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    def state(seconds):
        hou.setTime(seconds)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return [(p.position()[1], p.attribValue("bounce")) for p in w.geometry().points()]

    t0 = math.sqrt(2 * H0 / G)
    lines = []
    for i in range(N):
        e = EMIN + ESTEP * i
        # n 回目の弾みの頂点の時刻: 落ち始め + t0 + Σ_{k<n} 2·t0·e^k + t0·e^n
        peaks = []
        for n in (1, 2, 3):
            tp = START + t0 + sum(2 * t0 * e ** k for k in range(1, n)) + t0 * e ** n
            y, b = state(tp)[i]
            assert b == n, f"e={e:.2f}: 頂点の時刻で {n} 回目の弾みになっていない ({b})"
            want = H0 * e ** (2 * n)
            assert abs(y - want) < 1e-4, f"e={e:.2f} n={n}: 頂点 {y:.5f} が h0·e^(2n) = {want:.5f} と違う"
            peaks.append(y)
        stop = START + t0 * (1 + 2 * e / (1 - e))
        y_end, b_end = state(stop + 0.05)[i]
        assert y_end == 0 and b_end == -1, f"e={e:.2f}: 止まるはずの時刻のあとも弾んでいる ({y_end}, {b_end})"
        lines.append(f"e {e:.2f}: 頂点 " + " / ".join(f"{p:.3f}" for p in peaks) + f"・{stop - START:.2f}s で止まる")
    y0 = state(0.0)
    assert all(abs(y - H0) < 1e-6 for y, _ in y0), "落とす前に h0 にいない"

    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    assert len(copy.geometry().prims()) == len(sphere.geometry().prims()) * N
    return ["頂点 = h0·e^(2n) と一致(n = 1〜3)。" + " / ".join(lines) + f"・球 {N} 個"]


if __name__ == "__main__":
    for line in run():
        print(line)
