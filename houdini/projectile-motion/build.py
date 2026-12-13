# 放物運動(投げた物の軌跡)のノードを組んで cook し、時刻ごとの位置を確かめる(hython で実行)。
#   hython houdini/projectile-motion/build.py
# 組むもの: /obj/projectile_motion(geo)の中に line(13 点)→ attribwrangle(Points・snippet.vex)
#           sphere → copytopoints(球を部品の位置へ)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
N, LOOP, RADIUS = 13, 4.0, 0.11
PARAMS = {"speed": 3.2, "angle": 0.8727, "gravity": 4.9}


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)

    geo = hou.node("/obj").createNode("geo", "projectile_motion")
    line = geo.createNode("line")
    line.parm("originx").set(-(N - 1) / 2 * 0.1)
    line.parm("originy").set(0)
    line.parm("dirx").set(1)
    line.parm("diry").set(0)
    line.parm("dist").set((N - 1) * 0.1)
    line.parm("points").set(N)

    w = geo.createNode("attribwrangle", "physics")
    w.setInput(0, line)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "loop", "Loop", LOOP)
    add_float(w, "count", "Count", float(N))
    for name, value in PARAMS.items():
        add_float(w, name, name, float(value))

    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("radx").set(RADIUS)
    sphere.parm("rady").set(RADIUS)
    sphere.parm("radz").set(RADIUS)
    copy = geo.createNode("copytopoints")
    copy.setInput(0, sphere)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    def positions_at(seconds):
        hou.setFrame(seconds * hou.fps() + 1)  # $T = ($F - 1) / $FPS
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return [tuple(p.position()) for p in w.geometry().points()]

    p0 = positions_at(0.0)
    p_quarter = positions_at(LOOP / 4)
    p_loop = positions_at(LOOP)
    assert len(p0) == N, len(p0)
    names = [a.name() for a in w.geometry().pointAttribs()]
    assert "frac" in names, names
    moved = max(math.dist(a, b) for a, b in zip(p0, p_quarter))
    assert moved > 0.05, f"t=0 から LOOP/4 で動いていない (最大移動 {moved})"
    back = max(math.dist(a, b) for a, b in zip(p0, p_loop))
    assert back < 1e-3, f"t=LOOP で t=0 の姿に戻っていない (最大ずれ {back})"

    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    per = len(sphere.geometry().prims())
    total = len(copy.geometry().prims())
    assert total == per * N, f"球が {N} 個コピーされていない ({total} / {per})"
    return [f"点 {N} 個・LOOP/4 までの最大移動 {moved:.3f}・LOOP で元の姿へ(ずれ {back:.5f})・球 {N} 個"]


if __name__ == "__main__":
    for line in run():
        print(line)
