# カウンターアニメーションのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/counter-animation/build.py
# 組むもの: /obj/counter_animation(geo)の中に line(2 点)→ attribwrangle(Points・snippet.vex)、sphere → copytopoints
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
LOOP = 4.0


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)
    geo = hou.node("/obj").createNode("geo", "counter_animation")
    line = geo.createNode("line")
    line.parm("points").set(2)
    line.parm("dist").set(1.0)
    w = geo.createNode("attribwrangle", "move")
    w.setInput(0, line)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    ptg = w.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate("loop", "Loop", 1, default_value=(LOOP,)))
    ptg.append(hou.FloatParmTemplate("on", "On", 1, default_value=(1.0,)))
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
    for seconds in (0.0, LOOP * 0.25, LOOP * 0.5, LOOP):
        hou.setFrame(seconds * hou.fps() + 1)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        value = w.geometry().points()[0].attribValue("value")
        assert value == value and abs(value) < 1e6, f"t={seconds}s の value が有限でない"
        got.append(value)
    assert abs(got[0] - got[-1]) < 0.02, f"ループの頭と尻で値が違う ({got[0]} / {got[-1]})"
    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    per = len(sphere.geometry().prims())
    assert len(copy.geometry().prims()) == per * 2, "球が 2 個コピーされていない"
    return ["値 " + " / ".join(f"{v:.3f}" for v in got) + "・球 2 個"]


if __name__ == "__main__":
    for line in run():
        print(line)
