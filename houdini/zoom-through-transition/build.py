# くぐり抜けズーム(輪を通って替わる)のラングルを組んで cook し、画面の点の格子で mask / amount が遷移どおりに動くことを確かめる(hython で実行)。
#   hython houdini/zoom-through-transition/build.py
# 組むもの: /obj/zoom_through_transition_screen(geo)の中に grid(XY・0..1・点だけ)→ attribwrangle(Points・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
RES = 41


def add_parm(node, template):
    ptg = node.parmTemplateGroup()
    ptg.append(template)
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    geo = hou.node("/obj").createNode("geo", "zoom_through_transition_screen")
    grid = geo.createNode("grid")
    grid.parm("type").set("points")
    grid.parm("orient").set("xy")
    grid.parmTuple("size").set((1.0, 1.0))
    grid.parmTuple("t").set((0.5, 0.5, 0.0))
    grid.parm("rows").set(RES)
    grid.parm("cols").set(RES)
    w = geo.createNode("attribwrangle", "transition")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("loop", "Loop", 1, default_value=(10.0,)))
    add_parm(w, hou.FloatParmTemplate("aspect", "Aspect", 1, default_value=(1.6,)))
    w.setDisplayFlag(True)

    def means(seconds):
        hou.setTime(seconds)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        pts = w.geometry().points()
        assert len(pts) == RES * RES, len(pts)
        mask = sum(p.attribValue("mask") for p in pts) / len(pts)
        amount = sum(p.attribValue("amount") for p in pts) / len(pts)
        return mask, amount

    m0, a0 = means(0.0)
    assert m0 < 0.01 and a0 < 0.01, (m0, a0)
    m1, a1 = means(2.5)
    assert a1 > 0.5, a1
    m2, a2 = means(5.0)
    assert m2 > 0.99 and a2 < 0.01, (m2, a2)
    m3, a3 = means(9.5)
    assert m3 < 0.01 and a3 < 0.01, (m3, a3)
    return [
        f"t=0 mask {m0:.2f} amount {a0:.2f} → t=2.5 mask {m1:.2f} amount {a1:.2f} → "
        f"t=5 mask {m2:.2f} amount {a2:.2f} → t=9.5 mask {m3:.2f}・{RES}×{RES} 点"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
