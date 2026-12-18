# 積雪のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/snow-accumulation/build.py
# 組むもの: /obj/snow_accumulation(geo) の中に grid(XY・8×4.5・45×80)→ attribwrangle(Points・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
LOOP = 8.0


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "snow_accumulation")
    grid = geo.createNode("grid")
    grid.parm("orient").set("xy")
    grid.parm("sizex").set(8.0)
    grid.parm("sizey").set(4.5)
    grid.parm("rows").set(45)
    grid.parm("cols").set(80)

    w = geo.createNode("attribwrangle", "snow_accumulation")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "time", "Time", 0.0)
    add_float(w, "loop", "Loop", LOOP)
    add_float(w, "amount", "Amount", 1.0)
    add_float(w, "on", "On", 1.0)
    w.setDisplayFlag(True)

    def cook(time, on):
        w.parm("time").set(time)
        w.parm("on").set(on)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "Cd" in names and "effect" in names, names
        pts = g.points()
        assert len(pts) > 1000, len(pts)
        return [(tuple(p.position()), tuple(p.attribValue("Cd"))) for p in pts]

    def max_diff(a, b):
        return max(
            max(abs(x - y) for x, y in zip(pa[0], pb[0])),
            max(abs(x - y) for x, y in zip(pa[1], pb[1])),
        ) if False else max(
            max(max(abs(x - y) for x, y in zip(pa[0], pb[0])),
                max(abs(x - y) for x, y in zip(pa[1], pb[1])))
            for pa, pb in zip(a, b)
        )

    mid_on = cook(LOOP * 0.5, 1.0)
    mid_off = cook(LOOP * 0.5, 0.0)
    start = cook(0.0, 1.0)
    end = cook(LOOP, 1.0)

    on_off = max_diff(mid_on, mid_off)
    loop_diff = max_diff(start, end)
    assert on_off > 1e-3, f"on/off で絵が変わらない ({on_off})"
    assert loop_diff < 1e-4, f"ループの頭と尻がずれた ({loop_diff})"
    return [
        f"on/off の差 {on_off:.3f}・time 0 と {LOOP:g} の差 {loop_diff:.2e}・属性 Cd/effect あり"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
