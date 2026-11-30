# ばねで止まるラングルを組んで cook し、最初の山の深さ(行き過ぎ)と止まり方を確かめる(hython で実行)。
#   hython houdini/spring-settle/build.py
# 組むもの: /obj/spring_settle(geo)の中に line(X 方向に 5 点)→ attribwrangle(Points・snippet.vex)
#           box → copytopoints(箱を点の位置へ)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
N, FREQ, REST, HEIGHT, START = 5, 1.4, 0.8, 1.6, 0.5
ZMIN, ZSTEP = 0.15, 0.15


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)
    geo = hou.node("/obj").createNode("geo", "spring_settle")
    line = geo.createNode("line")
    line.parm("originx").set(-1.2)
    line.parm("dirx").set(1)
    line.parm("diry").set(0)
    line.parm("dist").set(2.4)
    line.parm("points").set(N)
    w = geo.createNode("attribwrangle", "spring")
    w.setInput(0, line)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for name, label, v in (("freq", "Freq", FREQ), ("rest", "Rest", REST), ("height", "Height", HEIGHT),
                           ("start", "Start", START), ("damping_min", "Damping Min", ZMIN),
                           ("damping_step", "Damping Step", ZSTEP)):
        add_float(w, name, label, v)
    box = geo.createNode("box")
    box.parmTuple("size").set((0.3, 0.3, 0.3))
    copy = geo.createNode("copytopoints")
    copy.setInput(0, box)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    def heights_at(seconds):
        # 秒をそのままフレームにすると端数になるので、時刻を直接決める
        hou.setTime(seconds)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return [p.position()[1] for p in w.geometry().points()]

    y0 = heights_at(0.0)
    assert all(abs(y - (REST + HEIGHT)) < 1e-5 for y in y0), f"落ちる前に上にいない {y0}"
    peaks = []
    for i in range(N):
        z = ZMIN + ZSTEP * i
        wd = 2 * math.pi * FREQ * math.sqrt(1 - z * z)
        tp = math.pi / wd                         # 最初の山(いちばん深く沈む時刻)
        y = heights_at(START + tp)[i]
        depth = (REST - y) / HEIGHT
        want = math.exp(-math.pi * z / math.sqrt(1 - z * z))
        assert abs(depth - want) < 1e-4, f"ζ={z:.2f}: 行き過ぎ {depth:.4f} が理論値 {want:.4f} と違う"
        peaks.append(depth)
    assert all(a > b for a, b in zip(peaks, peaks[1:])), f"ζ が大きいほど行き過ぎが小さくなっていない {peaks}"
    y_end = heights_at(START + 6.0)
    assert all(abs(y - REST) < 2e-3 for y in y_end), f"6 秒後に止まっていない {y_end}"

    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    assert len(copy.geometry().prims()) == 6 * N, len(copy.geometry().prims())
    return [
        "行き過ぎ(ζ 0.15〜0.75)" + " / ".join(f"{p * 100:.1f}%" for p in peaks)
        + f"(理論値 exp(−πζ/√(1−ζ²)) と一致)・6 秒後の誤差 {max(abs(y - REST) for y in y_end):.5f}・箱 {N} 個"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
