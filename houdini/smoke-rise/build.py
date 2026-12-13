# 立ちのぼる煙のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/smoke-rise/build.py
# 組むもの: /obj/smoke_rise(geo) の中に add(空)→ attribwrangle(Detail・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "smoke_rise")
    add = geo.createNode("add")

    w = geo.createNode("attribwrangle", "smoke_rise")
    w.setInput(0, add)
    w.parm("class").set("detail")
    w.parm("snippet").set(vex)
    add_float(w, "time", "Time", 0.0)
    add_float(w, "loop_seconds", "Loop Seconds", 8.0)
    add_float(w, "animate", "Animate", 1.0)
    add_float(w, "density", "Density", 0.55)
    add_float(w, "sway", "Sway", 0.08)
    w.setDisplayFlag(True)

    def cook(time, animate):
        w.parm("time").set(time)
        w.parm("animate").set(animate)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return w.geometry()

    g = cook(0.0, 1.0)
    pts = g.points()
    assert len(pts) == 24, f"点の数が 24 でない ({len(pts)})"
    names = [a.name() for a in g.pointAttribs()]
    for name in ("pscale", "alpha", "age", "Cd"):
        assert name in names, f"属性 {name} がない ({names})"
    pscales = [p.attribValue("pscale") for p in pts]
    alphas = [p.attribValue("alpha") for p in pts]
    assert all(0.05 < s < 0.45 for s in pscales), f"pscale が範囲外 ({min(pscales)}..{max(pscales)})"
    assert all(0.0 <= a <= 0.85 for a in alphas), f"alpha が範囲外 ({min(alphas)}..{max(alphas)})"
    # 年齢が大きい点ほど上にある(下から上まで並ぶ)
    by_age = sorted(pts, key=lambda p: p.attribValue("age"))
    assert by_age[0].position()[1] < by_age[-1].position()[1], "年齢と高さが対応していない"
    pos0 = [tuple(p.position()) for p in pts]

    # ループ: time 8 は time 0 と同じ絵
    g8 = cook(8.0, 1.0)
    pos8 = [tuple(p.position()) for p in g8.points()]
    for a, b in zip(pos0, pos8):
        assert all(abs(x - y) < 1e-5 for x, y in zip(a, b)), f"ループの頭と尻が一致しない ({a} / {b})"

    # 比較 off: animate 0 では時刻が進んでも静止する
    ga = cook(0.0, 0.0)
    gb = cook(3.0, 0.0)
    posa = [tuple(p.position()) for p in ga.points()]
    posb = [tuple(p.position()) for p in gb.points()]
    assert posa == posb, "animate 0 で静止していない"

    return [
        f"点 24 個・属性 pscale/alpha/age/Cd あり・pscale {min(pscales):.2f}..{max(pscales):.2f}"
        f"・alpha {min(alphas):.2f}..{max(alphas):.2f}・time 0/8 一致・animate 0 で静止"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
