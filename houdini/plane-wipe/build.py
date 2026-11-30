# 平面で切るワイプのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/plane-wipe/build.py
# 組むもの: /obj/plane_wipe(geo)の中に tube(polymesh)× 5 本(X に 1 ずつずらす)→ merge → attribwrangle(Primitives・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
XS = (-2.0, -1.0, 0.0, 1.0, 2.0)


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def per_column(geo):
    counts = [0] * len(XS)
    for pr in geo.prims():
        x = pr.positionAtInterior(0.5, 0.5)[0]
        counts[min(range(len(XS)), key=lambda i: abs(XS[i] - x))] += 1
    return counts


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "plane_wipe")
    merge = geo.createNode("merge")
    for i, x in enumerate(XS):
        tube = geo.createNode("tube", f"column{i}")
        tube.parm("type").set("poly")
        tube.parm("cap").set(True)
        tube.parm("rad1").set(0.2)
        tube.parm("rad2").set(0.2)
        tube.parm("height").set(2.4)
        tube.parm("rows").set(24)
        tube.parm("cols").set(24)
        tube.parm("tx").set(x)
        tube.parm("ty").set(1.2)
        merge.setInput(i, tube)

    w = geo.createNode("attribwrangle", "wipe")
    w.setInput(0, merge)
    w.parm("class").set("primitive")
    w.parm("snippet").set(vex)
    for name, label, val in (("tilt", "Tilt", 30.0), ("yaw", "Yaw", -14.0), ("progress", "Progress", 0.5), ("edge_width", "Edge Width", 0.12)):
        add_float(w, name, label, val)
    w.setDisplayFlag(True)

    base = len(merge.geometry().prims())
    counts = {}
    for p in (0.0, 0.5, 1.0):
        w.parm("progress").set(p)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        counts[p] = len(w.geometry().prims())
        if p == 0.5:
            cols = per_column(w.geometry())
            names = [a.name() for a in w.geometry().primAttribs()]
            assert "edge" in names and "dist" in names and "Cd" in names, names
            assert max(pr.attribValue("edge") for pr in w.geometry().prims()) > 0.5, "切り口に発光の色が付いていない"
    assert counts[0.0] == 0, f"progress 0 で面が残った ({counts[0.0]})"
    assert counts[1.0] == base, f"progress 1 で面が消えた ({counts[1.0]} / {base})"
    assert 0 < counts[0.5] < base
    # 左の柱ほど多く現れている(平面が左から順に横切る)
    assert all(cols[i] >= cols[i + 1] for i in range(len(cols) - 1)) and cols[0] > cols[-1], cols
    return [f"面の数 progress 0/0.5/1 = {counts[0.0]}/{counts[0.5]}/{counts[1.0]}(元 {base})・progress 0.5 の柱ごとの面 {cols}"]


if __name__ == "__main__":
    for line in run():
        print(line)
