# 爆発の火球のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/explosion-fireball/build.py
# 組むもの: /obj/explosion_fireball(geo) の中に grid(XY・8×4.5・90×160)→ attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "explosion_fireball")
    grid = geo.createNode("grid")
    grid.parm("orient").set("xy")
    grid.parm("sizex").set(8.0)
    grid.parm("sizey").set(4.5)
    grid.parm("rows").set(90)
    grid.parm("cols").set(160)

    w = geo.createNode("attribwrangle", "explosion_fireball")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "time", "Time", 0.0)
    add_float(w, "loop", "Loop", 6.0)
    add_float(w, "on", "On", 1.0)
    add_float(w, "blast_size", "BlastSize", 1.0)
    add_float(w, "smoke_amt", "SmokeAmt", 0.8)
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
        eff = [p.attribValue("effect") for p in pts]
        colors = [p.attribValue("Cd") for p in pts]
        return max(eff), colors

    still = 1.2
    on_max, _ = cook(still, 1.0)
    off_max, _ = cook(still, 0.0)
    _, colors0 = cook(0.0, 1.0)
    _, colors_loop = cook(6.0, 1.0)

    assert on_max > 0.05, f"on で効果の差が小さい ({on_max})"
    assert off_max < 1e-6, f"on 0 で効果が残った ({off_max})"
    # ループ一致: time 0 と time 6(loop)で Cd がそろう
    diff = max(
        abs(a[i] - b[i]) for a, b in zip(colors0, colors_loop) for i in range(3)
    )
    assert diff < 1e-4, f"ループの頭と尻で色がずれた ({diff})"
    return [
        f"効果の差の最大 on {on_max:.3f} / off {off_max:.6f}・属性 Cd/effect あり・"
        f"time 0 と 6 の Cd の差 {diff:.2e}"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
