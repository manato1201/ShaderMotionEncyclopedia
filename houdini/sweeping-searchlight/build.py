# サーチライトの首振り(光の柱が空を掃く)のノードを組んで cook し、床の明るさに場所による差が出ることを確かめる(hython で実行)。
#   hython houdini/sweeping-searchlight/build.py
# 組むもの: /obj/sweeping_searchlight(geo)の中に grid(床)→ attribwrangle(Points・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
CHECK_T = 1.25   # 技法が一番分かる時刻(代表コマ付近)


def add_parm(node, name, default):
    ptg = node.parmTemplateGroup()
    vals = default if isinstance(default, tuple) else (default,)
    ptg.append(hou.FloatParmTemplate(name, name.replace("_", " ").title(), len(vals), default_value=vals))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)

    geo = hou.node("/obj").createNode("geo", "sweeping_searchlight")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(9)
    grid.parm("sizey").set(3)
    grid.parm("rows").set(31)
    grid.parm("cols").set(91)
    w = geo.createNode("attribwrangle", "light")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, "loop", 10.0)
    add_parm(w, "amp_deg", 50.0)
    add_parm(w, "spot_pos", (0.0, 3.1, -3.6))
    add_parm(w, "reach", 4.2)
    add_parm(w, "inner", 5.0)
    add_parm(w, "outer", 9.0)
    add_parm(w, "ambient", 0.06)
    w.setDisplayFlag(True)

    def lights_at(seconds):
        hou.setFrame(seconds * hou.fps() + 1)   # $T = ($F - 1) / $FPS
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return [p.attribValue("light") for p in w.geometry().points()]

    lit = lights_at(CHECK_T)
    assert len(lit) == 31 * 91, len(lit)
    assert all(v == v and abs(v) < 100 for v in lit), "明るさが有限でない"
    spread = max(lit) - min(lit)
    assert spread > 0.02, f"t={CHECK_T}s で床の明るさに差がない (幅 {spread:.4f})"
    return [f"t={CHECK_T:g}s の床の明るさ {min(lit):.3f}〜{max(lit):.3f}(幅 {spread:.3f})・点 {len(lit)} 個"]


if __name__ == "__main__":
    for line in run():
        print(line)
