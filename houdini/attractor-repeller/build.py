# アトラクターとリペラーのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/attractor-repeller/build.py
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
    geo = hou.node("/obj").createNode("geo", "attractor_repeller")
    line = geo.createNode("line")
    line.parm("points").set(300)
    line.parm("dist").set(1.0)
    w = geo.createNode("attribwrangle", "attractor_repeller")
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
    pos_pull, val_pull = cook(2.5, 1.0)
    pos_repel, val_repel = cook(4.5, 1.0)
    pos6, _ = cook(6.0, 1.0)
    assert max(abs(a[i] - b[i]) for a, b in zip(pos0, pos6) for i in range(3)) < 1e-4, "ループで位置がずれた"
    assert val_pull[0] < 0.4 and val_repel[0] > 1.5, (val_pull[0], val_repel[0])
    mean_pull = sum((p[0] ** 2 + p[2] ** 2) ** 0.5 for p in pos_pull) / len(pos_pull)
    mean_repel = sum((p[0] ** 2 + p[2] ** 2) ** 0.5 for p in pos_repel) / len(pos_repel)
    assert mean_repel > mean_pull * 3, (mean_pull, mean_repel)
    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    return [f"点 {len(w.geometry().points())} 個・属性 value あり・チェック通過"]


if __name__ == "__main__":
    for line in run():
        print(line)
