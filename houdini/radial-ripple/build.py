# 中心から広がる波紋のラングルを組んで cook し、距離による遅れと減衰を確かめる(hython で実行)。
#   hython houdini/radial-ripple/build.py
# 組むもの: /obj/radial_ripple(geo)の中に grid(17 × 17 点)→ attribwrangle(Points・snippet.vex)
#           box(底を y = 0 に)→ copytopoints(scale で伸び縮み)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
N, SPACING, A, LAM, T, D, BASE = 17, 0.36, 0.35, 2.4, 1.6, 3.0, 0.5


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    geo = hou.node("/obj").createNode("geo", "radial_ripple")
    grid = geo.createNode("grid")
    grid.parm("type").set("points")
    grid.parmTuple("size").set(((N - 1) * SPACING, (N - 1) * SPACING))
    grid.parm("rows").set(N)
    grid.parm("cols").set(N)
    w = geo.createNode("attribwrangle", "ripple")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for name, label, v in (("amplitude", "Amplitude", A), ("wavelength", "Wavelength", LAM),
                           ("period", "Period", T), ("decay", "Decay", D), ("base", "Base", BASE)):
        add_float(w, name, label, v)
    box = geo.createNode("box")
    box.parmTuple("size").set((0.3, 1.0, 0.3))
    box.parmTuple("t").set((0.0, 0.5, 0.0))
    copy = geo.createNode("copytopoints")
    copy.setInput(0, box)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    def sample(seconds):
        hou.setTime(seconds)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return [(p.attribValue("r"), p.attribValue("h")) for p in w.geometry().points()]

    pts0 = sample(0.37)
    assert len(pts0) == N * N, len(pts0)
    # 遅れ: 距離 r の点は、中心より r/λ 周期だけ遅れて同じ形になる(振れ幅は e^(−r/D) 倍)
    for r, h in pts0:
        delayed = 0.37 - r / LAM * T
        want = A * math.exp(-r / D) * math.sin(2 * math.pi * delayed / T)
        assert abs(h - want) < 1e-5, (r, h, want)
    # 減衰: 1 周期の間の最大の高さが e^(−r/D) で小さくなる
    rings = {}
    for k in range(32):
        for r, h in sample(k * T / 32):
            key = round(r, 3)
            rings[key] = max(rings.get(key, -1.0), abs(h))
    rs = sorted(rings)
    peaks = [rings[r] for r in rs]
    assert all(a >= b - A * 0.006 for a, b in zip(peaks, peaks[1:])), "遠いほど振れ幅が小さくなっていない"   # 32 コマの標本なので最大で 0.5% の差
    far = rs[-1]
    assert abs(rings[far] / A - math.exp(-far / D)) < 0.01, (rings[far], math.exp(-far / D))

    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    assert len(copy.geometry().prims()) == 6 * N * N, len(copy.geometry().prims())
    ys = copy.geometry().boundingBox()
    assert ys.minvec()[1] > -1e-5, "箱の底が床より下にある"
    return [
        f"h が A·e^(−r/D)·sin(2π(t/T − r/λ)) と一致({N * N} 点)・1 周期の最大の高さ 中心 {rings[rs[0]]:.3f} → 角(r {far:.2f}){rings[far]:.3f}"
        f"(e^(−r/D) = {math.exp(-far / D):.3f})・箱 {N * N} 個"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
