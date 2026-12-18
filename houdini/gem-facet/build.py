# 宝石のファセットのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/gem-facet/build.py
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
    geo = hou.node("/obj").createNode("geo", "gem_facet")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(8)
    sphere.parm("cols").set(8)
    normal = geo.createNode("normal")
    normal.setInput(0, sphere)
    w = geo.createNode("attribwrangle", "gem_facet")
    w.setInput(0, normal)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "time", "Time", 0.0)
    add_float(w, "loop", "Loop", 6.0)
    add_float(w, "sparkle", "Sparkle", 1.3)
    add_float(w, "effect_on", "Effect On", 1.0)
    w.setDisplayFlag(True)

    def cook(time, on):
        w.parm("time").set(time)
        w.parm("effect_on").set(on)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        assert "Cd" in [a.name() for a in g.pointAttribs()]
        assert "glint" in [a.name() for a in g.pointAttribs()]
        return [p.attribValue("glint") for p in g.points()], [p.attribValue("Cd") for p in g.points()]

    # 閃光は時刻で変わるので、数コマ見て最大を取る
    on_max = max(max(cook(t, 1.0)[0]) for t in (0.0, 1.0, 2.0, 3.0))
    off_max = max(cook(0.0, 0.0)[0])
    _, colors0 = cook(0.0, 1.0)
    _, colors6 = cook(6.0, 1.0)
    assert on_max > 0.3, f"閃光が出ていない ({on_max})"
    assert off_max < 1e-6, f"effect_on 0 で閃光が残った ({off_max})"
    diff = max(abs(a[i] - b[i]) for a, b in zip(colors0, colors6) for i in range(3))
    assert diff < 1e-4, f"ループの頭と尻で色がずれた ({diff})"
    return [f"閃光最大 on {on_max:.3f} / off {off_max:.6f}・time 0 と 6 の Cd の差 {diff:.2e}"]


if __name__ == "__main__":
    for line in run():
        print(line)
