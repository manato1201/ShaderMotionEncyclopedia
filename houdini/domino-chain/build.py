# ドミノの連鎖のノードを組んで cook し、順に倒れること・次の板を突き抜けないこと・最後にもたれて止まることを確かめる(hython で実行)。
#   hython houdini/domino-chain/build.py
# 組むもの: /obj/domino_chain(geo)の中に line(14 点 = 支点)→ attribwrangle(Points・snippet.vex)
#           box(支点が原点になるよう中心をずらす)→ copytopoints(orient で倒す)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
N, H, T, W, SP, FALL, START = 14, 0.8, 0.1, 0.4, 0.42, 0.55, 0.6


def add_parm(node, name, default, integer=False):
    ptg = node.parmTemplateGroup()
    Tp = hou.IntParmTemplate if integer else hou.FloatParmTemplate
    ptg.append(Tp(name, name.title(), 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def rest(phi):
    return phi + math.asin(max(-1, min(1, (SP * math.cos(phi) - T) / H)))


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)
    geo = hou.node("/obj").createNode("geo", "domino_chain")
    line = geo.createNode("line")
    line.parm("dirx").set(0)
    line.parm("diry").set(0)
    line.parm("dirz").set(1)
    line.parm("dist").set((N - 1) * SP)
    line.parm("points").set(N)
    w = geo.createNode("attribwrangle", "domino")
    w.setInput(0, line)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for name, v in (("fall", FALL), ("start", START), ("height", H), ("thick", T), ("spacing", SP)):
        add_parm(w, name, v)
    add_parm(w, "sequential", 1, integer=True)
    box = geo.createNode("box")
    box.parm("sizex").set(W)
    box.parm("sizey").set(H)
    box.parm("sizez").set(T)
    box.parm("ty").set(H / 2)
    box.parm("tz").set(-T / 2)   # 前の下の辺が原点
    copy = geo.createNode("copytopoints")
    copy.setInput(0, box)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    def angles(seconds, sequential=1):
        hou.setFrame(seconds * hou.fps() + 1)
        w.parm("sequential").set(sequential)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return [p.attribValue("angle") for p in w.geometry().points()]

    assert max(angles(0.0)) == 0, "t=0 で立っていない"
    for i in range(0, 6 * 24, 3):
        a = angles(i / 24)
        for k in range(N - 1):
            assert a[k] <= rest(a[k + 1]) + 1e-5, f"{i / 24:.2f}s: {k} 枚目が次の板を突き抜けた"
            if a[k + 1] > 1e-6:   # 次の板が動くのは、前の板が当たる角まで倒れてから
                assert a[k] >= rest(0) - 1e-4, f"{i / 24:.2f}s: {k + 1} 枚目が前の板に当たられる前に動いた"
    mid = angles(2.0)
    moving = sum(1 for x in mid if x > 1e-4)
    assert 2 < moving < N, f"2.0s で連鎖の途中になっていない({moving} 枚)"
    end = angles(5.5)
    assert abs(end[-1] - math.pi / 2) < 1e-5, "最後の板が床まで倒れていない"
    assert all(abs(end[k] - rest(end[k + 1])) < 1e-4 for k in range(N - 1)), "前の板が次の板にもたれて止まっていない"
    together = angles(0.9, sequential=0)
    assert min(together) > 0, "同時の場合に全部が動き始めていない"
    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    assert len(copy.geometry().prims()) == N * len(box.geometry().prims())
    return [
        f"2.0s で {moving}/{N} 枚が動く・6 秒ぶん 48 回で突き抜けなし・当たられる前に動く板なし・5.5s で最後 90°・先頭 {math.degrees(end[0]):.1f}° でもたれて停止・"
        f"同時なら 0.9s で全部が動く"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
