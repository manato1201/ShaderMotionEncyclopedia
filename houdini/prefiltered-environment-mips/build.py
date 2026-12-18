# 粗さでぼける環境反射(プリフィルタ)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/prefiltered-environment-mips/build.py
# 組むもの: /obj/prefiltered_environment_mips(geo) の中に grid(XY・8×4.5・45×80)→ attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "prefiltered_environment_mips")
    grid = geo.createNode("grid")
    grid.parm("orient").set("xy")
    grid.parm("sizex").set(8.0)
    grid.parm("sizey").set(4.5)
    grid.parm("rows").set(45)
    grid.parm("cols").set(80)

    w = geo.createNode("attribwrangle", "prefiltered_environment_mips")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "time", "Time", 0.0)
    add_float(w, "loop", "Loop", 6.0)
    add_float(w, "on", "On", 1.0)
    w.setDisplayFlag(True)

    def cook(time, on):
        w.parm("time").set(time)
        w.parm("on").set(on)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "Cd" in names and "value" in names, names
        pts = g.points()
        assert len(pts) > 1000, len(pts)
        vals = [p.attribValue("value") for p in pts]
        colors = [p.attribValue("Cd") for p in pts]
        return max(vals), colors

    on_max, colors0 = cook(1.7999999999999998, 1.0)
    off_max, _ = cook(1.7999999999999998, 0.0)
    _, colors_loop = cook(6.0, 1.0)
    _, colors_start = cook(0.0, 1.0)

    assert on_max > 0.25, f"効果が足りない ({on_max})"
    assert off_max < 1e-6, f"on 0 で効果が残った ({off_max})"
    diff = max(
        abs(a[i] - b[i]) for a, b in zip(colors_start, colors_loop) for i in range(3)
    )
    assert diff < 1e-4, f"ループの頭と尻で色がずれた ({diff})"
    return [
        f"value 最大 on {on_max:.3f} / off {off_max:.6f}・属性 Cd/value あり・"
        f"time 0 と 6 の Cd の差 {diff:.2e}"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
