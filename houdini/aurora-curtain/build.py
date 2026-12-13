# オーロラのカーテンのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/aurora-curtain/build.py
# 組むもの: /obj/aurora_curtain(geo) の中に grid(XY・8×4.5・90×160)→ attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "aurora_curtain")
    grid = geo.createNode("grid")
    grid.parm("orient").set("xy")
    grid.parm("sizex").set(8.0)
    grid.parm("sizey").set(4.5)
    grid.parm("rows").set(90)
    grid.parm("cols").set(160)

    w = geo.createNode("attribwrangle", "aurora_curtain")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "time", "Time", 0.0)
    add_float(w, "loop", "Loop", 8.0)
    add_float(w, "intensity", "Intensity", 1.6)
    add_float(w, "ray_freq", "Ray Freq", 140.0)
    add_float(w, "wave_amp", "Wave Amp", 0.1)
    add_float(w, "aurora_on", "Aurora On", 1.0)
    w.setDisplayFlag(True)

    def cook(time, on):
        w.parm("time").set(time)
        w.parm("aurora_on").set(on)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "Cd" in names and "aurora" in names, names
        pts = g.points()
        assert len(pts) > 1000, len(pts)
        bright = [p.attribValue("aurora") for p in pts]
        colors = [p.attribValue("Cd") for p in pts]
        return max(bright), colors

    on_max, colors0 = cook(0.0, 1.0)
    off_max, _ = cook(0.0, 0.0)
    _, colors8 = cook(8.0, 1.0)

    assert on_max > 0.4, f"幕の明るさが足りない ({on_max})"
    assert off_max < 1e-6, f"aurora_on 0 で幕が残った ({off_max})"
    # ループ一致: time 0 と time 8(loop)で Cd がそろう
    diff = max(
        abs(a[i] - b[i]) for a, b in zip(colors0, colors8) for i in range(3)
    )
    assert diff < 1e-4, f"ループの頭と尻で色がずれた ({diff})"
    return [
        f"幕の明るさ最大 on {on_max:.3f} / off {off_max:.6f}・属性 Cd/aurora あり・"
        f"time 0 と 8 の Cd の差 {diff:.2e}"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
