# スポットの走査のノードを組んで cook し、留まっている間はいちばん明るい所が台座の位置に来ることを確かめる(hython で実行)。
#   hython houdini/spot-sweep/build.py
# 組むもの: /obj/spot_sweep(geo)の中に grid(床)→ attribwrangle(Points・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
N, SPACING, STEP, MOVE = 5, 1.6, 1.25, 0.45
ORDER = [0, 1, 2, 3, 4, 3, 2, 1]


def add_parm(node, name, default, integer=False):
    ptg = node.parmTemplateGroup()
    vals = default if isinstance(default, tuple) else (default,)
    T = hou.IntParmTemplate if integer else hou.FloatParmTemplate
    ptg.append(T(name, name.title(), len(vals), default_value=vals))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)
    geo = hou.node("/obj").createNode("geo", "spot_sweep")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(9)
    grid.parm("sizey").set(3)
    grid.parm("rows").set(31)
    grid.parm("cols").set(91)
    w = geo.createNode("attribwrangle", "spot")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, "stops", N, integer=True)
    add_parm(w, "spacing", SPACING)
    add_parm(w, "step", STEP)
    add_parm(w, "move", MOVE)
    add_parm(w, "spot_pos", (0.0, 6.5, 3.2))
    add_parm(w, "inner", 6.0)
    add_parm(w, "outer", 9.0)
    add_parm(w, "ambient", 0.04)
    w.setDisplayFlag(True)

    def at(seconds):
        hou.setFrame(seconds * hou.fps() + 1)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        pts = w.geometry().points()
        lit = [p for p in pts if p.attribValue("cone") > 0.5]
        cx = sum(p.position()[0] for p in lit) / max(1, len(lit))   # 円錐の中に入った範囲の中心
        return cx, pts[0].attribValue("lit_stop"), len(lit), len(pts)

    seen = []
    for k in range(len(ORDER)):
        x, stop, lit, total = at(k * STEP + 1.0)   # 留まっている間
        expect = ORDER[k] * SPACING - (N - 1) * SPACING / 2
        assert stop == ORDER[k], f"{k} 番目に照らす台座が {stop}(期待 {ORDER[k]})"
        assert abs(x - expect) < 0.3, f"{k} 番目: 照らされた範囲の中心 x {x:.2f} が台座 {expect:.2f} にない"
        assert 0 < lit < total * 0.2, f"照らされた範囲が狭くない {lit} / {total}"
        seen.append(round(x, 1))
    x0 = at(0.0)[0]
    x_loop = at(len(ORDER) * STEP)[0]
    assert abs(x0 - x_loop) < 1e-5, (x0, x_loop)
    return [f"留まる 8 回の照らされた範囲の中心 x {seen}(台座の順 0→4→1)・円錐に入る点は床の 2 割未満・{len(ORDER) * STEP:g}s で一致"]


if __name__ == "__main__":
    for line in run():
        print(line)
