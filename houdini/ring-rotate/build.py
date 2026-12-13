# 輪に並べて回すの点列を組んで cook し、等間隔と 1 周の循環を確かめる(hython で実行)。
#   hython houdini/ring-rotate/build.py
# 組むもの: /obj/ring_rotate(geo) の中に python(12 点)→ attribwrangle(Points・snippet.vex)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
COUNT, RADIUS, LOOP = 12, 2.0, 6.0


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def add_int(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.IntParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def positions(node):
    node.cook(force=True)
    assert not node.errors(), node.errors()
    return [tuple(p.position()) for p in node.geometry().points()]


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "ring_rotate")
    points = geo.createNode("python", "points")
    points.parm("python").set(
        "geo = hou.pwd().geometry()\n"
        f"for i in range({COUNT}):\n"
        "    geo.createPoint()\n"
    )

    w = geo.createNode("attribwrangle", "ring_rotate")
    w.setInput(0, points)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_int(w, "count", "Count", COUNT)
    add_float(w, "radius", "Radius", RADIUS)
    add_float(w, "loop", "Loop", LOOP)
    w.setDisplayFlag(True)

    hou.setFps(24)
    # frame 1 = 0 秒、frame 37 = 1.5 秒(90°)、frame 145 = 6 秒(360° で元に戻る)
    at = {}
    for frame in (1, 37, 145):
        hou.setFrame(frame)
        at[frame] = positions(w)

    start = at[1]
    assert len(start) == COUNT, f"点が {len(start)} 個で {COUNT} 個でない"
    for x, y, z in start:
        assert abs(math.hypot(x, z) - RADIUS) < 1e-5, f"半径が {RADIUS} でない {(x, y, z)}"
        assert abs(y) < 1e-6, f"高さが 0 でない {(x, y, z)}"
    angles = [math.degrees(math.atan2(x, z)) % 360.0 for x, _y, z in start]
    for i, a in enumerate(angles):
        assert abs(a - i * 30.0) < 1e-4, f"点 {i} の角度 {a} が {i * 30.0} でない"
    # 1.5 秒で先頭は手前 (0,0,2) から横 (2,0,0) へ、6 秒で全員が元の場所へ
    head = at[37][0]
    assert abs(head[0] - RADIUS) < 1e-5 and abs(head[2]) < 1e-5, f"1.5 秒の先頭が {head}"
    for p, q in zip(at[145], start):
        assert all(abs(a - b) < 1e-5 for a, b in zip(p, q)), f"6 秒で戻っていない {p} / {q}"

    g = w.geometry()
    heights = [p.attribValue("height") for p in g.points()]
    assert abs(heights[0] - 0.55) < 1e-6 and abs(heights[-1] - 1.21) < 1e-6, heights
    return [
        f"点 {COUNT} 個・半径 {RADIUS}・角度 0° から 30° 間隔・"
        f"1.5 秒で先頭が ({head[0]:.2f}, {head[1]:.2f}, {head[2]:.2f})・6 秒で全員が元の場所・"
        f"高さ {heights[0]:.2f} → {heights[-1]:.2f}"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
