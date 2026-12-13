# ゆっくり始まりゆっくり止まるのノードを組んで cook し、3 点の位置を確かめる(hython で実行)。
#   hython houdini/slow-in-slow-out/build.py
# 組むもの: /obj/slow_in_slow_out(geo) の中に line(点 3 つ)→ attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "slow_in_slow_out")
    line = geo.createNode("line", "lanes")
    line.parmTuple("origin").set((0.0, 0.0, 0.0))
    line.parmTuple("dir").set((0.0, 1.0, 0.0))
    line.parm("dist").set(1.6)
    line.parm("points").set(3)

    w = geo.createNode("attribwrangle", "slow_in_slow_out")
    w.setInput(0, line)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "time", "Time", 2.0)
    add_float(w, "loop", "Loop", 6.0)
    add_float(w, "half_travel", "Half Travel", 1.8)
    add_float(w, "lane_spacing", "Lane Spacing", 0.8)
    w.setDisplayFlag(True)

    # 往路 75%(t=2.0)では x が等速 0.90・イーズイン 0.225・出入り 1.2375 に離れる。
    # 左端の静止(t=0.0)と右端の静止(t=3.0)では 3 点ともそろう。
    expected = {
        0.0: [-1.8, -1.8, -1.8],
        2.0: [0.9, 0.225, 1.2375],
        3.0: [1.8, 1.8, 1.8],
    }
    rows = {}
    for t, want in expected.items():
        w.parm("time").set(t)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        points = w.geometry().points()
        assert len(points) == 3, f"t={t}: 点が {len(points)} 個"
        xs = [p.position().x() for p in points]
        rows[t] = xs
        for got, exp in zip(xs, want):
            assert abs(got - exp) < 1e-5, f"t={t}: x {xs} が期待 {want} と違う"
        names = [a.name() for a in w.geometry().pointAttribs()]
        assert "progress" in names and "lane" in names and "Cd" in names, names

    mid = rows[2.0]
    return [
        f"t=2.0(往路 75%)の x 等速 {mid[0]:.3f}・イーズイン {mid[1]:.3f}・"
        f"出入り {mid[2]:.4f} / t=0.0 は 3 点とも -1.8、t=3.0 は 3 点とも 1.8"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
