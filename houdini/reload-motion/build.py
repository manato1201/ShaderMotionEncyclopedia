# リロードのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/reload-motion/build.py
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
    geo = hou.node("/obj").createNode("geo", "reload_motion")
    line = geo.createNode("line")
    line.parm("points").set(8)
    line.parm("dist").set(1.0)
    w = geo.createNode("attribwrangle", "reload_motion")
    w.setInput(0, line)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "time", "time", 0.0)
    add_float(w, "loop", "loop", 6.0)
    add_float(w, "effect_on", "effect_on", 1.0)
    w.setDisplayFlag(True)
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    for a in ("radx", "rady", "radz"):
        sphere.parm(a).set(0.05)
    copy = geo.createNode("copytopoints")
    copy.setInput(0, sphere)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    def cook(time, on):
        w.parm("time").set(time)
        w.parm("effect_on").set(on)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        assert "value" in [a.name() for a in g.pointAttribs()]
        return [tuple(p.position()) for p in g.points()], [p.attribValue("value") for p in g.points()]

    pos0, val0 = cook(0.0, 1.0)
    pos_drop, val_drop = cook(2.0, 1.0)
    pos_insert, _ = cook(3.2, 1.0)
    pos6, _ = cook(6.0, 1.0)
    assert max(abs(a[i] - b[i]) for a, b in zip(pos0, pos6) for i in range(3)) < 1e-4, "ループで位置がずれた"
    assert val0[0] < 0.01 and val_drop[0] > 0.99, (val0[0], val_drop[0])
    assert 0.12 < pos_drop[7][1] < 1.04, f"落下マガジンが空中でない ({pos_drop[7]})"
    assert pos_insert[3][1] > 0.9, f"挿すマガジンが低い ({pos_insert[3]})"
    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    return [f"点 {len(w.geometry().points())} 個・属性 value あり・チェック通過"]


if __name__ == "__main__":
    for line in run():
        print(line)
