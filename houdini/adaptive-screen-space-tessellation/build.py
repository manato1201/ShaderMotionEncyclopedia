# 地形の適応テッセレーション（近い所・急な所だけ細かく）のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/adaptive-screen-space-tessellation/build.py
# 芯の計算: 画面上の大きさと斜面の急さから分割段数を決め、近い所・急な所だけ格子を細かくする。グリッド点の最小再現。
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
    geo = hou.node("/obj").createNode("geo", "adaptive_screen_space_tessellation")
    grid = geo.createNode("grid")
    grid.parm("orient").set("xy")
    grid.parm("sizex").set(8.0)
    grid.parm("sizey").set(4.5)
    grid.parm("rows").set(45)
    grid.parm("cols").set(80)
    w = geo.createNode("attribwrangle", "adaptive_screen_space_tessellation")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "time", "Time", 0.0)
    add_float(w, "loop", "Loop", 8.0)
    add_float(w, "on", "On", 1.0)
    w.setDisplayFlag(True)

    def cook(time, on):
        w.parm("time").set(time)
        w.parm("on").set(on)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "Cd" in names and "value" in names and "effect" in names, names
        pts = g.points()
        vals = [p.attribValue("value") for p in pts]
        colors = [p.attribValue("Cd") for p in pts]
        return max(vals), colors

    # on/off の差(value)がどこかで出ること、off では差が消えること、ループ両端で色が一致すること
    on_max = max(cook(8.0 * f, 1.0)[0] for f in (0.0, 0.25, 0.5, 0.75))
    off_max, colors_off = cook(0.0, 0.0)
    _, colors0 = cook(0.0, 1.0)
    _, colors_loop = cook(8.0, 1.0)
    assert on_max > 0.02, f"on/off の差が小さい ({on_max})"
    assert off_max < 1e-6, f"on 0 で差が残った ({off_max})"
    diff = max(abs(a[i] - b[i]) for a, b in zip(colors0, colors_loop) for i in range(3))
    assert diff < 1e-4, f"ループの頭と尻で色がずれた ({diff})"
    return [f"value 最大 on {on_max:.3f} / off {off_max:.6f}・time 0 と 8 の Cd の差 {diff:.2e}"]

if __name__ == "__main__":
    for line in run():
        print(line)
