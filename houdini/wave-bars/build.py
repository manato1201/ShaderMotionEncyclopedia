# 波打つバーの列を組んで、各時刻で高さの列が式どおりか・周期で元に戻るかを確かめる(hython で実行)。
#   hython houdini/wave-bars/build.py
# 組むもの: /obj/wave_bars(geo) の中に grid(21 点の列)→ attribwrangle(Points・snippet.vex)、
#           box(0.2 × 1 × 0.2)→ copytopoints
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))

COUNT = 21
SPACING = 0.32
LOOP = 4.0
PHASE_STEP = 2.0 * math.pi / 10.0
BASE_HEIGHT = 1.1
AMPLITUDE = 0.75


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def expected_height(i, t):
    return BASE_HEIGHT + AMPLITUDE * math.sin(2.0 * math.pi * t / LOOP - i * PHASE_STEP)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "wave_bars")

    grid = geo.createNode("grid", "points")
    grid.parm("cols").set(COUNT)
    grid.parm("rows").set(1)
    grid.parm("sizex").set((COUNT - 1) * SPACING)
    grid.parm("sizey").set(0.0)

    w = geo.createNode("attribwrangle", "wave")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "time", "Time", 0.0)
    add_float(w, "loop", "Loop", LOOP)
    add_float(w, "phase_step", "Phase Step", PHASE_STEP)
    add_float(w, "base_height", "Base Height", BASE_HEIGHT)
    add_float(w, "amplitude", "Amplitude", AMPLITUDE)

    box = geo.createNode("box", "bar")
    box.parm("sizex").set(0.2)
    box.parm("sizey").set(1.0)
    box.parm("sizez").set(0.2)

    copy = geo.createNode("copytopoints", "bars")
    copy.setInput(0, box)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    heights = {}
    for t in (0.0, 1.0, 2.0, LOOP):
        w.parm("time").set(t)
        copy.cook(force=True)
        assert not copy.errors(), copy.errors()
        pts = w.geometry().points()
        assert len(pts) == COUNT, f"点の数 {len(pts)} が {COUNT} でない"
        hs = [p.attribValue("height") for p in pts]
        heights[t] = hs
        for i, h in enumerate(hs):
            assert abs(h - expected_height(i, t)) < 1e-4, (
                f"t={t} i={i}: 高さ {h} が式の {expected_height(i, t)} と違う"
            )
        # 底が y=0 にそろうこと(点の y = 高さ/2)
        for p, h in zip(pts, hs):
            assert abs(p.position()[1] - h * 0.5) < 1e-4, p.position()

    # 周期で元に戻る(位相が 1 周する)
    for a, b in zip(heights[0.0], heights[LOOP]):
        assert abs(a - b) < 1e-4, f"周期 {LOOP}s で高さが戻っていない {a} / {b}"
    # 山が進む: t=1 では i=0,10,20 が山(高さ最大)、t=0 では山はその手前にある
    assert abs(heights[1.0][10] - (BASE_HEIGHT + AMPLITUDE)) < 1e-4, heights[1.0][10]
    assert heights[0.0][10] < heights[1.0][10] - 0.5, heights[0.0][10]
    # 箱が 21 個コピーされている
    prims = len(copy.geometry().prims())
    assert prims == COUNT * 6, f"面の数 {prims} が {COUNT * 6} でない"
    return [
        f"点 {COUNT} 個・面 {prims} 個・t=0/1/2/4 の高さが式どおり"
        f"(t=1 の中央 {heights[1.0][10]:.2f} が山)・周期 {LOOP}s で元に戻る"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
