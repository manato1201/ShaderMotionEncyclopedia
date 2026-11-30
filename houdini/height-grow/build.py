# 高さで伸びて現れるのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/height-grow/build.py
# 組むもの: /obj/height_grow(geo)の中に tube(柱・Primitive Type: Polygon・高さ 2・Rows 41)→ attribwrangle(Primitives・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "height_grow")
    tube = geo.createNode("tube")
    tube.parm("type").set("poly")
    tube.parm("rad1").set(0.22)
    tube.parm("rad2").set(0.22)
    tube.parm("height").set(2.0)
    tube.parm("ty").set(1.0)  # 底を床(y = 0)に置く
    tube.parm("rows").set(41)
    tube.parm("cols").set(32)
    bb = tube.geometry().boundingBox()
    assert abs(bb.minvec()[1]) < 1e-4 and abs(bb.maxvec()[1] - 2.0) < 1e-4, bb

    w = geo.createNode("attribwrangle", "grow")
    w.setInput(0, tube)
    w.parm("class").set("primitive")
    w.parm("snippet").set(vex)
    add_float(w, "progress", "Progress", 0.5)
    add_float(w, "band", "Band", 0.12)
    add_float(w, "height", "Height", 2.0)
    w.setDisplayFlag(True)

    base = len(tube.geometry().prims())
    res = {}
    for p in (0.0, 0.5, 1.0):
        w.parm("progress").set(p)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        tops = [max(pt.position()[1] for pt in pr.points()) for pr in g.prims()]
        res[p] = (len(g.prims()), max(tops) if tops else 0.0)
        if p == 0.5:
            cut = 0.5 * (2.0 + 0.12 * 1.2)
            edges = sorted(((sum(pt.position()[1] for pt in pr.points()) / pr.numVertices(), pr.attribValue("edge")) for pr in g.prims()))
            hot = [y for y, e in edges if e > 0.5]
            assert hot and min(hot) > cut - 0.12, f"光る面が切り口の帯の外にある ({min(hot):.3f} < {cut - 0.12:.3f})"
            assert max(e for y, e in edges if y < cut - 0.3) == 0.0, "切り口から離れた面まで光っている"

    assert res[0.0][0] == 0, f"progress 0 で面が残った ({res[0.0][0]})"
    assert 0 < res[0.5][0] < base, f"progress 0.5 で一部だけ残っていない ({res[0.5][0]} / {base})"
    assert res[0.5][1] <= 0.5 * (2.0 + 0.144) + 0.05 + 1e-4, f"切り口より上の面が残った ({res[0.5][1]:.3f})"
    assert res[1.0][0] == base, f"progress 1 で全部が出ていない ({res[1.0][0]} / {base})"
    return [f"面の数 progress 0/0.5/1 = {res[0.0][0]}/{res[0.5][0]}/{res[1.0][0]}(元 {base})・0.5 で残る面の上端 {res[0.5][1]:.2f}・帯の面だけ edge > 0.5"]


if __name__ == "__main__":
    for line in run():
        print(line)
