# 重さの表現のノードを組んで cook し、沈みと到達の高さを確かめる(hython で実行)。
#   hython houdini/weight-lift/build.py
# 組むもの: /obj/weight_lift(geo) の中に box 2 つ(重い一辺 1.2・軽い一辺 0.55)
#   → 属性付けの attribwrangle(i@heavy・f@cx)→ merge
#   → attribwrangle(Points・snippet.vex、スペアパラメータ time・on)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def make_box(geo, name, size, cx, heavy):
    box = geo.createNode("box", name)
    box.parmTuple("size").set((size, size, size))
    box.parmTuple("t").set((cx, size / 2.0, 0.0))  # 底を y=0 に付ける
    tag = geo.createNode("attribwrangle", name + "_tag")
    tag.setInput(0, box)
    tag.parm("class").set("point")
    tag.parm("snippet").set(f"i@heavy = {heavy}; f@cx = {cx};")
    return tag


def bounds(node):
    """(重い箱の底, 重い箱の天面, 軽い箱の底, 軽い箱の天面)"""
    ys = {0: [], 1: []}
    for p in node.geometry().points():
        ys[p.attribValue("heavy")].append(p.position().y())
    return min(ys[1]), max(ys[1]), min(ys[0]), max(ys[0])


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "weight_lift")
    heavy = make_box(geo, "heavy_box", 1.2, -1.15, 1)
    light = make_box(geo, "light_box", 0.55, 1.15, 0)
    merge = geo.createNode("merge", "both")
    merge.setInput(0, heavy)
    merge.setInput(1, light)

    w = geo.createNode("attribwrangle", "weight_lift")
    w.setInput(0, merge)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "time", "Time", 0.0)
    add_float(w, "on", "On", 1.0)
    w.setDisplayFlag(True)

    def check(time, on, expected):
        w.parm("time").set(time)
        w.parm("on").set(on)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        got = bounds(w)
        for g, e in zip(got, expected):
            assert abs(g - e) < 1e-3, f"time {time} on {on}: {got} != {expected}"
        return got

    # 頭と尻はどちらも床の上・元の高さ(ループがつながる)
    check(0.0, 1.0, (0.0, 1.2, 0.0, 0.55))
    check(6.0, 1.0, (0.0, 1.2, 0.0, 0.55))
    # 1.2s: 重い方は 12% 沈んで天面 1.2*0.88=1.056、軽い方は高さ 0.9625 まで上がり天面 1.5125
    mid = check(1.2, 1.0, (0.0, 1.056, 0.9625, 1.5125))
    # 3.0s: どちらも底が 1.10 に到達している
    top = check(3.0, 1.0, (1.10, 2.30, 1.10, 1.65))
    # off の 2.2s: どちらも同じく底が 1.10(同じ動き)
    check(2.2, 0.0, (1.10, 2.30, 1.10, 1.65))

    return [
        f"time 1.2: 重い天面 {mid[1]:.3f}(沈み 0.144)・軽い底 {mid[2]:.4f} / "
        f"time 3.0: 底はどちらも {top[0]:.2f}・off 2.2s も底 1.10"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
