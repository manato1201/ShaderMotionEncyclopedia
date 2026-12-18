# 水しぶきのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/splash-droplets/build.py
# 組むもの: /obj/splash_droplets(geo) の中に grid(XZ・3×3・10×14(140 点 = 水滴))→ attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "splash_droplets")
    grid = geo.createNode("grid")
    grid.parm("orient").set("zx")
    grid.parm("sizex").set(3.0)
    grid.parm("sizey").set(3.0)
    grid.parm("rows").set(10)
    grid.parm("cols").set(14)

    w = geo.createNode("attribwrangle", "splash_droplets")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "time", "Time", 0.0)
    add_float(w, "loop", "Loop", 4.0)
    add_float(w, "effect_on", "Effect On", 1.0)
    add_float(w, "gravity", "Gravity", 9.8)
    w.setDisplayFlag(True)

    def cook(time, on):
        w.parm("time").set(time)
        w.parm("effect_on").set(on)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "Cd" in names and "amount" in names, names
        pts = g.points()
        assert len(pts) > 100, len(pts)
        amt = [p.attribValue("amount") for p in pts]
        state = [(p.attribValue("P"), p.attribValue("Cd")) for p in pts]
        return max(amt), state

    # 代表時刻はループの 1/4(効果が出ている頃)
    t_mid = 4.0 * 0.25
    on_max, state0 = cook(t_mid, 1.0)
    off_max, _ = cook(t_mid, 0.0)
    _, state_loop = cook(t_mid + 4.0, 1.0)

    assert on_max > 0.05, f"効果の量が足りない ({on_max})"
    assert off_max < 1e-4, f"effect_on 0 で効果が残った ({off_max})"
    # ループ一致: t と t+loop で P と Cd がそろう
    diff = 0.0
    for (p0, c0), (p1, c1) in zip(state0, state_loop):
        for i in range(3):
            diff = max(diff, abs(p0[i] - p1[i]), abs(c0[i] - c1[i]))
    assert diff < 1e-4, f"ループの頭と尻でずれた ({diff})"
    return [
        f"効果の量最大 on {on_max:.3f} / off {off_max:.6f}・属性 Cd/amount あり・"
        f"t と t+loop の差 {diff:.2e}"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
