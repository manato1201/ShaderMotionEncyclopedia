# ろうそくの揺れる明かりのノードを組んで cook し、揺れの範囲と循環を確かめる(hython で実行)。
#   hython houdini/candle-flicker/build.py
# 組むもの: /obj/candle_flicker(geo)の中に line(9 点)→ attribwrangle(Points・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
N, SPAN = 9, 3.2
LOOP = 6.0


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)

    geo = hou.node("/obj").createNode("geo", "candle_flicker")
    line = geo.createNode("line")
    line.parm("originx").set(-SPAN / 2)
    line.parm("originy").set(1.0)
    line.parm("dirx").set(1)
    line.parm("diry").set(0)
    line.parm("dist").set(SPAN)
    line.parm("points").set(N)

    w = geo.createNode("attribwrangle", "flicker")
    w.setInput(0, line)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "loop", "Loop", LOOP)
    w.setDisplayFlag(True)

    def values_at(seconds):
        hou.setFrame(seconds * hou.fps() + 1)  # $T = ($F - 1) / $FPS
        w.cook(force=True)
        assert not w.errors(), w.errors()
        points = w.geometry().points()
        assert len(points) == N
        return (
            points[0].attribValue("intensity"),
            points[0].attribValue("lean"),
            points[0].attribValue("stretch"),
            [p.attribValue("Cd") for p in points],
        )

    # ループ全体を 0.25 秒刻みで見て、強さの範囲と振れ幅を確かめる
    samples = [values_at(i * 0.25) for i in range(int(LOOP / 0.25) + 1)]
    intensities = [s[0] for s in samples]
    assert all(0.84 - 1e-3 <= v <= 1.16 + 1e-3 for v in intensities), intensities
    assert max(intensities) - min(intensities) > 0.2, "強さがほとんど振れていない"
    assert all(abs(s[1]) <= 0.101 for s in samples), "傾きが大きすぎる"
    assert all(0.88 - 1e-3 <= s[2] <= 1.12 + 1e-3 for s in samples), "伸びが範囲外"
    # ループの頭(t=0)と尻(t=6)で一致する
    first, last = samples[0], samples[-1]
    assert abs(first[0] - last[0]) < 1e-4, f"頭と尻の強さが違う {first[0]} / {last[0]}"
    assert abs(first[1] - last[1]) < 1e-4 and abs(first[2] - last[2]) < 1e-4
    assert all(all(c == c for c in cd) for cd in first[3]), "Cd に NaN がある"
    return [
        f"点 {N} 個・強さの範囲 {min(intensities):.3f}..{max(intensities):.3f}"
        f"・t=0 と t={LOOP:g} で強さ {first[0]:.3f} が一致"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
