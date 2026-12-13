# 歩行の上下動(歩きの周期)のノードを組んで cook し、時刻ごとの値を確かめる(hython で実行)。
#   hython houdini/walk-cycle-bob/build.py
# 組むもの: /obj/walk_cycle_bob(geo)の中に line(2 点)→ attribwrangle(Points・snippet.vex)
#           sphere → copytopoints(主役と基準に球を置く)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
LOOP = 4.0
CHECKS = [
        (0.0, 0.035),
        (0.5, -0.035),
        (4.0, 0.035),
]  # (秒, 期待する上下動)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)
    geo = hou.node("/obj").createNode("geo", "walk_cycle_bob")
    line = geo.createNode("line")
    line.parm("points").set(2)
    line.parm("dist").set(1.0)
    w = geo.createNode("attribwrangle", "move")
    w.setInput(0, line)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    ptg = w.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate("loop", "Loop", 1, default_value=(LOOP,)))
    w.setParmTemplateGroup(ptg)
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    for a in ("radx", "rady", "radz"):
        sphere.parm(a).set(0.09)
    copy = geo.createNode("copytopoints")
    copy.setInput(0, sphere)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    got = []
    for seconds, expected in CHECKS:
        hou.setFrame(seconds * hou.fps() + 1)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        value = w.geometry().points()[0].attribValue("value")
        got.append(value)
        assert abs(value - expected) < 0.02, f"t={seconds}s の上下動 {value} が期待 {expected} と違う"
    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    per = len(sphere.geometry().prims())
    assert len(copy.geometry().prims()) == per * 2, "球が 2 個コピーされていない"
    return [f"値 " + " / ".join(f"{v:.3f}" for v in got) + "・球 2 個"]


if __name__ == "__main__":
    for line in run():
        print(line)
