# 地平線は目の高さに置くのラングルを組んで cook し、cue 属性を確かめる(hython で実行)。
#   hython houdini/horizon-line-placement/build.py
# 組むもの: /obj/horizon_line_placement(geo)の中に line(−Z へ 7 点)→ color(珊瑚色)→ attribwrangle(Points・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
N, SPACING = 7, 1.7
CORAL = (1.0, 0.159, 0.12)        # #ff6f61 を線形にした値(おおよそ)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)
    hou.setFrame(49)              # t = 2 秒(往復の途中)
    geo = hou.node("/obj").createNode("geo", "horizon_line_placement")
    line = geo.createNode("line")
    line.parm("originy").set(1.0)
    line.parm("dirx").set(0)
    line.parm("diry").set(0)
    line.parm("dirz").set(-1)
    line.parm("dist").set((N - 1) * SPACING)
    line.parm("points").set(N)
    color = geo.createNode("color")
    color.setInput(0, line)
    color.parmTuple("color").set(CORAL)
    w = geo.createNode("attribwrangle", "cue")
    w.setInput(0, color)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    pts = w.geometry().points()
    assert len(pts) == N, len(pts)
    names = [a.name() for a in w.geometry().pointAttribs()]
    assert "cue" in names and "Cd" in names, names
    cues = [p.attribValue("cue") for p in pts]
    assert all(-1e-6 <= c <= 1.0 + 1e-6 for c in cues), cues
    assert max(cues) - min(cues) >= 0.0, cues
    cds = [p.attribValue("Cd") for p in pts]
    # cue は時刻だけで決まる(t=2s で 0.5)ため全点同値。Cd が珊瑚色から変わっていることを確かめる
    assert abs(cues[0] - 0.5) < 1e-6, cues
    assert any(abs(a - b) > 1e-6 for a, b in zip(cds[0], CORAL)), f"Cd が変わっていない {cds}"
    return [f"cue {cues[0]:.3f} → {cues[-1]:.3f}・点 {N} 個・Cd 手前 {tuple(round(v, 3) for v in cds[0])} 奥 {tuple(round(v, 3) for v in cds[-1])}"]


if __name__ == "__main__":
    for line in run():
        print(line)
