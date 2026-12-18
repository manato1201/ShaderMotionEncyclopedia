# ディスプレイスメントマッピングのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/displacement-mapping/build.py
# 組むもの: /obj/displacement_mapping(geo) の中に grid(XY・4×2.25・45×80)→ attribwrangle(Points・snippet.vex)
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
    geo = hou.node("/obj").createNode("geo", "displacement_mapping")
    grid = geo.createNode("grid")
    grid.parm("orient").set("xy"); grid.parm("sizex").set(4.0); grid.parm("sizey").set(2.25)
    grid.parm("rows").set(45); grid.parm("cols").set(80)
    w = geo.createNode("attribwrangle", "displacement_mapping")
    w.setInput(0, grid); w.parm("class").set("point"); w.parm("snippet").set(vex)
    add_float(w, "time", "Time", 2.0)
    add_float(w, "loop", "Loop", 8.0)
    add_float(w, "amount", "Amount", 0.55)
    add_float(w, "on", "On", 1.0)
    w.setDisplayFlag(True)
    def cook(time, on):
        w.parm("time").set(time); w.parm("on").set(on); w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "Cd" in names and "value" in names, names
        pts = g.points(); assert len(pts) > 1000, len(pts)
        return [p.attribValue("value") for p in pts], [p.attribValue("Cd") for p in pts]
    on_v, colors0 = cook(2.0, 1.0)
    off_v, _ = cook(2.0, 0.0)
    _, colors1 = cook(2.0 + 8.0, 1.0)
    diff_onoff = max(abs(a - b) for a, b in zip(on_v, off_v))
    assert diff_onoff > 0.02, f"on/off で値が変わらない ({diff_onoff})"
    diff_loop = max(abs(a[i] - b[i]) for a, b in zip(colors0, colors1) for i in range(3))
    assert diff_loop < 1e-4, f"ループの頭と尻で色がずれた ({diff_loop})"
    return [f"value の on/off 最大差 {diff_onoff:.3f}・属性 Cd/value あり・loop 前後の Cd の差 {diff_loop:.2e}"]
if __name__ == "__main__":
    for line in run():
        print(line)
