# 雪の足跡と轍(変形)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/snow-trail-deformation/build.py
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
    geo = hou.node("/obj").createNode("geo", "snow_trail_deformation")
    grid = geo.createNode("grid")
    grid.parm("orient").set("xy")
    grid.parm("sizex").set(9.0)
    grid.parm("sizey").set(7.0)
    grid.parm("rows").set(70)
    grid.parm("cols").set(90)
    w = geo.createNode("attribwrangle", "snow_trail_deformation")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "time", "time", 0.0)
    add_float(w, "loop", "loop", 6.0)
    add_float(w, "effect_on", "effect_on", 1.0)
    add_float(w, "depth", "depth", 0.09)
    add_float(w, "sparkle", "sparkle", 1.0)
    w.setDisplayFlag(True)

    def cook(time, on):
        w.parm("time").set(time)
        w.parm("effect_on").set(on)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "Cd" in names and "trail" in names, names
        pts = g.points()
        vals = [p.attribValue("trail") for p in pts]
        colors = [p.attribValue("Cd") for p in pts]
        return max(vals), sum(vals) / len(vals), colors

    on_max, on_mean, _ = cook(3.0, 1.0)  # 轍は時間とともに現れるので途中で測る
    off_max, off_mean, _ = cook(3.0, 0.0)
    _, _, colors0 = cook(0.0, 1.0)
    _, _, colors_loop = cook(6.0, 1.0)
    assert on_max > 0.4, f"マスクができていない ({on_max})"
    assert off_max < 1e-6, f"effect_on 0 でマスクが残った ({off_max})"
    diff = max(abs(a[i] - b[i]) for a, b in zip(colors0, colors_loop) for i in range(3))
    assert diff < 1e-4, f"ループの頭と尻で色がずれた ({diff})"
    return [
        f"属性 trail 最大 on {on_max:.3f} / off {off_max:.3f}・平均 on {on_mean:.3f} / off {off_mean:.3f}・"
        f"time 0 と 6.0 の Cd の差 {diff:.2e}"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
