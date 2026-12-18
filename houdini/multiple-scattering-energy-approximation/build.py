# 雲の影側が真っ暗にならない多重散乱のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/multiple-scattering-energy-approximation/build.py
# 組むもの: /obj/multiple_scattering_energy_approximation(geo)の中に grid(XY・4x2.25・45x80)-> attribwrangle(Points・snippet.vex)
import os
import hou
HERE = os.path.dirname(os.path.abspath(__file__))
LOOP = 4.0

def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)

def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    geo = hou.node("/obj").createNode("geo", "multiple_scattering_energy_approximation")
    grid = geo.createNode("grid")
    grid.parm("orient").set("xy")
    grid.parm("sizex").set(4.0)
    grid.parm("sizey").set(2.25)
    grid.parm("rows").set(45)
    grid.parm("cols").set(80)
    w = geo.createNode("attribwrangle", "multiple_scattering_energy_approximation")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "time", "Time", LOOP * 0.37)
    add_float(w, "loop", "Loop", LOOP)
    add_float(w, "on", "On", 1.0)
    add_float(w, "amount", "Amount", 1.0)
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
        assert all(v == v and abs(v) < 1e6 for v in vals), "value に有限でない値がある"
        return vals, colors

    _, colors0 = cook(LOOP * 0.37, 1.0)
    diff_onoff = 0.0
    for frac_t in (0.37, 0.5, 0.9):
        on_v, _ = cook(LOOP * frac_t, 1.0)
        off_v, _ = cook(LOOP * frac_t, 0.0)
        diff_onoff = max(diff_onoff, max(abs(a - b) for a, b in zip(on_v, off_v)))
    _, colors1 = cook(LOOP * 0.37 + LOOP, 1.0)
    assert diff_onoff > 0.02, f"on/off で value が変わらない ({diff_onoff})"
    diff_loop = max(abs(a[k] - b[k]) for a, b in zip(colors0, colors1) for k in range(3))
    assert diff_loop < 1e-4, f"ループの頭と尻で色がずれた ({diff_loop})"
    return [f"value の on/off 最大差 {diff_onoff:.3f}・属性 Cd/value あり・loop 前後の Cd の差 {diff_loop:.2e}"]

if __name__ == "__main__":
    for line in run():
        print(line)
