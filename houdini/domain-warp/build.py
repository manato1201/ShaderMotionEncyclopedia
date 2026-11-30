# ドメインワープのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/domain-warp/build.py
# 組むもの: /obj/domain_warp(geo)の中に grid(ZX 面・4 × 4・121 × 121)→ attribwrangle(Points・snippet.vex)
import math
import os
import statistics

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "domain_warp")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(4)
    grid.parm("sizey").set(4)
    grid.parm("rows").set(121)
    grid.parm("cols").set(121)
    w = geo.createNode("attribwrangle", "warp")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "scale", "Scale", 1.3)
    add_float(w, "warp", "Warp", 2.0)
    add_float(w, "drift", "Drift", 0.6)
    add_float(w, "phase", "Phase", 0.0)
    w.setDisplayFlag(True)

    def values():
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        return [p.attribValue("fbm") for p in g.points()], [p.attribValue("warp") for p in g.points()]

    def roughness(vals, n=121):
        # 隣り合う点の差の平均(模様が細かく流れるほど大きい)
        return statistics.mean(abs(vals[i] - vals[i + 1]) for i in range(len(vals) - 1) if (i + 1) % n)

    fb, wp = values()
    diff = statistics.mean(abs(a - b) for a, b in zip(fb, wp))
    assert diff > 0.05, f"歪ませても値がほとんど変わらない ({diff:.4f})"
    assert 0.0 <= min(wp) and max(wp) <= 1.1, f"warp の値が範囲外 ({min(wp):.2f}..{max(wp):.2f})"
    r_fbm, r_warp = roughness(fb), roughness(wp)
    assert r_warp > 1.5 * r_fbm, f"歪ませても模様が細かくならない ({r_fbm:.4f} → {r_warp:.4f})"

    # 強さ 0・漂い 0 なら、歪ませた値は fBm と同じになる(式の確かめ)
    w.parm("warp").set(0.0)
    w.parm("drift").set(0.0)
    fb0, wp0 = values()
    same = max(abs(a - b) for a, b in zip(fb0, wp0))
    assert same < 1e-6, f"warp 0 で fbm と一致しない ({same})"

    # 漂いは 1 周(2π)で元に戻る
    w.parm("warp").set(2.0)
    w.parm("drift").set(0.6)
    w.parm("phase").set(2 * math.pi)
    _, wp2 = values()
    loop = max(abs(a - b) for a, b in zip(wp, wp2))
    assert loop < 1e-4, f"phase 2π で元に戻らない ({loop})"
    return [f"fbm と warp の差の平均 {diff:.3f}・隣の点との差 fbm {r_fbm:.4f} → warp {r_warp:.4f}・warp 0・drift 0 で一致・phase 2π で一致"]


if __name__ == "__main__":
    for line in run():
        print(line)
