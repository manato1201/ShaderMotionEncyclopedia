# 葉序のらせんのノードを組んで cook し、個数の育ち方と、黄金角でむらなく詰まることを確かめる(hython で実行)。
#   hython houdini/phyllotaxis-growth/build.py
# 組むもの: /obj/phyllotaxis(geo)の中に attribwrangle(Detail・snippet.vex)→ copytopoints(sphere を粒へ)
import math
import os
import statistics

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
GOLDEN = 180.0 * (3 - math.sqrt(5))  # 137.5077...


def add_parm(node, name, default, integer=False):
    ptg = node.parmTemplateGroup()
    T = hou.IntParmTemplate if integer else hou.FloatParmTemplate
    ptg.append(T(name, name.replace("_", " ").title(), 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def nn_spread(points):
    """最も近い粒までの距離の変動係数(標準偏差 / 平均)。小さいほどむらなく詰まっている"""
    ps = [(p[0], p[2]) for p in points]
    d = []
    for i, a in enumerate(ps):
        d.append(min(math.hypot(a[0] - b[0], a[1] - b[1]) for j, b in enumerate(ps) if j != i))
    return statistics.pstdev(d) / statistics.mean(d)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)
    geo = hou.node("/obj").createNode("geo", "phyllotaxis")
    w = geo.createNode("attribwrangle", "florets")
    w.parm("class").set("detail")
    w.parm("snippet").set(vex)
    add_parm(w, "loop", 8.0)
    add_parm(w, "grow_time", 5.6)
    add_parm(w, "max_count", 220, integer=True)
    add_parm(w, "spacing", 0.05)
    add_parm(w, "angle", GOLDEN)
    add_parm(w, "size", 0.034)
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    copy = geo.createNode("copytopoints")
    copy.setInput(0, sphere)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    def at(seconds, angle):
        hou.setFrame(seconds * hou.fps() + 1)
        w.parm("angle").set(angle)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return w.geometry()

    n_half = len(at(2.8, GOLDEN).points())
    g = at(5.6, GOLDEN)
    pts = [p.position() for p in g.points()]
    assert len(pts) == 220, len(pts)
    assert 90 <= n_half <= 130, f"2.8 秒(半分の時間)で個数がおよそ半分でない {n_half}"
    rmax = max(math.hypot(p[0], p[2]) for p in pts)
    assert abs(rmax - 0.05 * math.sqrt(220)) < 1e-4, rmax
    cv_golden = nn_spread(pts)
    cv_45 = nn_spread([p.position() for p in at(5.6, 45.0).points()])
    assert cv_golden < 0.2, f"黄金角で詰まり方にむらがある {cv_golden}"
    assert cv_45 > cv_golden * 2, f"45° のほうがむらが大きくない {cv_45} / {cv_golden}"
    at(5.6, GOLDEN)
    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    assert len(copy.geometry().prims()) == 220 * len(sphere.geometry().prims())
    return [
        f"2.8s で {n_half} 個・5.6s で 220 個(外周 {rmax:.3f})・最も近い粒までの距離の変動係数 "
        f"黄金角 {cv_golden:.3f} / 45° {cv_45:.3f}・球 220 個"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
