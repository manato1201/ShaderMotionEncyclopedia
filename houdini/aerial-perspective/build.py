# 空気遠近のラングルを組んで cook し、距離で霧の割合と彩度が変わることを確かめる(hython で実行)。
#   hython houdini/aerial-perspective/build.py
# 組むもの: /obj/aerial(geo)の中に line(-Z へ 7 点 = 並んだ物)→ color(珊瑚色)→ attribwrangle(Points・snippet.vex)
import colorsys
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
N, SPACING, DENSITY = 7, 3.5, 0.055
CAM = (0.35, 1.6, 5.0)
CORAL = (1.0, 0.159, 0.12)        # #ff6f61 を線形にした値(おおよそ)
HAZE = (0.254, 0.29, 0.371)      # #8a96a5 を線形にした値(おおよそ)


def add_parm(node, template):
    ptg = node.parmTemplateGroup()
    ptg.append(template)
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    geo = hou.node("/obj").createNode("geo", "aerial")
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

    w = geo.createNode("attribwrangle", "aerial_haze")
    w.setInput(0, color)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("cam_pos", "Camera Position", 3, default_value=CAM))
    add_parm(w, hou.FloatParmTemplate("haze", "Haze", 3, default_value=HAZE))
    add_parm(w, hou.FloatParmTemplate("density", "Density", 1, default_value=(DENSITY,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    pts = w.geometry().points()
    assert len(pts) == N
    hz = [p.attribValue("haze") for p in pts]
    sats = [colorsys.rgb_to_hsv(*p.attribValue("Cd"))[1] for p in pts]
    for p, h in zip(pts, hz):
        d = math.dist(p.position(), CAM)
        assert abs(h - (1 - math.exp(-(DENSITY * d) ** 2))) < 1e-5, (d, h)
    assert all(a < b for a, b in zip(hz, hz[1:])), f"遠い点ほど霧が濃くなっていない {hz}"
    assert all(a > b for a, b in zip(sats, sats[1:])), f"遠い点ほど彩度が落ちていない {sats}"
    assert hz[0] < 0.1 and hz[-1] > 0.8, hz
    return [
        f"霧の割合 {hz[0]:.3f} → {hz[-1]:.3f}(距離 {math.dist(pts[0].position(), CAM):.1f} → {math.dist(pts[-1].position(), CAM):.1f})"
        f"・彩度 {sats[0]:.2f} → {sats[-1]:.2f}"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
