# 磁石への引き寄せのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/magnet-attract-vertex/build.py
# 組むもの: /obj/magnet_attract_vertex(geo)の中に Sphere(Polygon Mesh・Rows 48・Columns 64・Radius 0.7) → attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "magnet_attract_vertex")
    src = geo.createNode("sphere")
    src.parm("type").set("polymesh")
    src.parm("rows").set(48)
    src.parm("cols").set(64)
    src.parm("radx").set(0.7)
    src.parm("rady").set(0.7)
    src.parm("radz").set(0.7)

    w = geo.createNode("attribwrangle", "deform")
    w.setInput(0, src)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "amount", "Amount", 1.0)
    add_float(w, "strength", "Strength", 0.55)
    add_float(w, "on", "On", 1.0)
    w.setDisplayFlag(True)

    def max_disp(amount, on):
        w.parm("amount").set(amount)
        w.parm("on").set(on)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "rest" in names and "disp" in names, names
        return max(p.attribValue("disp") for p in g.points())

    on_disp = max_disp(1.0, 1.0)
    assert on_disp > 0.25, f"on の最大の移動量が小さい ({on_disp:.3f})"
    off_disp = max_disp(1.0, 0.0)
    zero_disp = max_disp(0.0, 1.0)
    return [f"最大の移動量 on {on_disp:.3f} / off {off_disp:.3f} / amount 0 {zero_disp:.3f}・属性 rest/disp あり"]


if __name__ == "__main__":
    for line in run():
        print(line)
