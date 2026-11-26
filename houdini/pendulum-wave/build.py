# 振り子の波のノードを組んで cook し、時刻ごとの角度を確かめる(hython で実行)。
#   hython houdini/pendulum-wave/build.py
# 組むもの: /obj/pendulum_wave(geo)の中に line(N 点 = 支点)→ attribwrangle(Points・snippet.vex)
#           sphere → copytopoints(球を重りの位置へ)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
N, SPACING, LOOP, K, LONGEST, AMP = 12, 0.3, 12.0, 14.0, 1.6, 22.0


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)

    geo = hou.node("/obj").createNode("geo", "pendulum_wave")
    line = geo.createNode("line")
    line.parm("originx").set(-(N - 1) / 2 * SPACING)
    line.parm("originy").set(2.3)
    line.parm("dirx").set(1)
    line.parm("diry").set(0)
    line.parm("dist").set((N - 1) * SPACING)
    line.parm("points").set(N)

    w = geo.createNode("attribwrangle", "swing")
    w.setInput(0, line)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "loop", "Loop", LOOP)
    add_float(w, "base_cycles", "Base Cycles", K)
    add_float(w, "longest", "Longest", LONGEST)
    add_float(w, "amplitude", "Amplitude", AMP)

    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("radx").set(0.085)
    sphere.parm("rady").set(0.085)
    sphere.parm("radz").set(0.085)
    copy = geo.createNode("copytopoints")
    copy.setInput(0, sphere)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    def angles_at(seconds):
        hou.setFrame(seconds * hou.fps() + 1)   # $T = ($F - 1) / $FPS
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return [p.attribValue("angle") for p in w.geometry().points()]

    a0 = angles_at(0.0)
    a_mid = angles_at(3.0)
    a_loop = angles_at(LOOP)
    amp = math.radians(AMP)
    assert len(a0) == N
    assert max(abs(a - amp) for a in a0) < 1e-4, f"t=0 で全部が振れ幅の端にそろっていない {a0}"
    assert max(a_mid) - min(a_mid) > amp, f"t=3 で角度がばらけていない {a_mid}"
    assert max(abs(a - amp) for a in a_loop) < 1e-3, f"t=T で再びそろっていない {a_loop}"

    names = [a.name() for a in w.geometry().pointAttribs()]
    assert "pivot" in names and "len" in names and "angle" in names, names
    lens = [p.attribValue("len") for p in w.geometry().points()]
    assert abs(lens[0] - LONGEST) < 1e-5 and abs(lens[-1] - LONGEST * (K / (K + N - 1)) ** 2) < 1e-5, lens

    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    per = len(sphere.geometry().prims())
    total = len(copy.geometry().prims())
    assert total == per * N, f"球が {N} 個コピーされていない ({total} / {per})"
    return [
        f"t=0 / 3 / {LOOP:g}s の角度の幅 {max(a0) - min(a0):.5f} / {max(a_mid) - min(a_mid):.3f} / {max(a_loop) - min(a_loop):.5f} rad"
        f"・長さ {lens[0]:.3f}〜{lens[-1]:.3f}・球 {N} 個"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
