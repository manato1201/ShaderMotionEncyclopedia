# 星のワープのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/star-warp/build.py
# 組むもの: /obj/star_warp(geo) の中に attribwrangle(Detail・snippet.vex)。入力は要らない。
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def segment_lengths(geo):
    lengths = []
    for prim in geo.prims():
        pts = prim.points()
        assert len(pts) == 2, f"折れ線の点が 2 個でない ({len(pts)})"
        a, b = pts[0].position(), pts[1].position()
        lengths.append(math.dist(tuple(a), tuple(b)))
    return lengths


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "star_warp")
    w = geo.createNode("attribwrangle", "star_warp")
    w.parm("class").set("detail")
    w.parm("snippet").set(vex)
    add_float(w, "time", "Time", 0.0)
    add_float(w, "warp", "Warp", 1.0)
    add_float(w, "cycles", "Cycles", 2.0)
    add_float(w, "loop", "Loop", 6.0)
    add_float(w, "exposure", "Exposure", 0.18)
    w.setDisplayFlag(True)

    def cook(time, warp):
        w.parm("time").set(time)
        w.parm("warp").set(warp)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return w.geometry()

    # 流れる状態: 折れ線 72 本・点 144 個、筋が伸びていて、半径は 1.85 以内
    g0 = cook(0.0, 1.0)
    assert len(g0.prims()) == 72, f"折れ線が 72 本でない ({len(g0.prims())})"
    assert len(g0.points()) == 144, f"点が 144 個でない ({len(g0.points())})"
    names = [a.name() for a in g0.pointAttribs()]
    assert "Cd" in names and "phase" in names and "radius" in names, names
    radii = [pt.attribValue("radius") for pt in g0.points()]
    assert max(radii) <= 1.85 + 1e-6, f"半径が 1.85 を超えた ({max(radii)})"
    lengths = segment_lengths(g0)
    assert max(lengths) > 0.05, f"筋が伸びていない (最大 {max(lengths)})"
    pos0 = [tuple(pt.position()) for pt in g0.points()]

    # ループの頭尾一致: time 6(2 周ぶん)は time 0 と同じ位置に戻る
    g6 = cook(6.0, 1.0)
    pos6 = [tuple(pt.position()) for pt in g6.points()]
    assert len(pos6) == len(pos0)
    drift = max(math.dist(a, b) for a, b in zip(pos0, pos6))
    assert drift < 1e-5, f"ループの頭と尻で位置がずれた ({drift})"

    # 止まった星: warp 0 では尾と頭が重なり、筋の長さが 0 になる
    g_off = cook(3.0, 0.0)
    off_lengths = segment_lengths(g_off)
    assert max(off_lengths) < 1e-6, f"warp 0 で筋が残った ({max(off_lengths)})"

    return [
        f"折れ線 {len(g0.prims())} 本・点 {len(g0.points())} 個・筋の最大長 {max(lengths):.3f}"
        f"・半径最大 {max(radii):.3f}・time 0/6 のずれ {drift:.2e}・warp 0 の筋 {max(off_lengths):.2e}"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
