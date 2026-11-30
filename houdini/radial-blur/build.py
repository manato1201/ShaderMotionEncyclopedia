# 放射状のぼかしのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/radial-blur/build.py
# 組むもの: /obj/radial_blur(geo)の中に grid(ZX 面・4 × 4・161 × 161)→ attribwrangle「pattern」(Points・模様の Cd)
#   → attribwrangle「blur」(Points・snippet.vex。入力 0 と 1 の両方に pattern をつなぐ)
# 確かめ方: 同心円の模様は平均で薄まり、中心から出る放射の模様はほとんど変わらない(読む点が同じ放射線の上に並ぶから)。
import math
import os
import statistics

import hou

HERE = os.path.dirname(os.path.abspath(__file__))

PATTERN = """
float r = length(set(@P.x, @P.z));
float a = atan2(@P.z, @P.x);
float v = chi("mode") == 0 ? 0.5 + 0.5 * cos(r * 18.0) : 0.5 + 0.5 * cos(a * 8.0);
v@Cd = set(v, v, v);
"""


def add_parm(node, template):
    ptg = node.parmTemplateGroup()
    ptg.append(template)
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "radial_blur")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(4)
    grid.parm("sizey").set(4)
    grid.parm("rows").set(161)
    grid.parm("cols").set(161)
    pat = geo.createNode("attribwrangle", "pattern")
    pat.setInput(0, grid)
    pat.parm("class").set("point")
    pat.parm("snippet").set(PATTERN)
    add_parm(pat, hou.IntParmTemplate("mode", "Mode", 1, default_value=(0,)))

    w = geo.createNode("attribwrangle", "blur")
    w.setInput(0, pat)
    w.setInput(1, pat)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("center", "Center", 3, default_value=(0.0, 0.0, 0.0)))
    add_parm(w, hou.FloatParmTemplate("strength", "Strength", 1, default_value=(0.3,)))
    add_parm(w, hou.IntParmTemplate("samples", "Samples", 1, default_value=(16,)))
    w.setDisplayFlag(True)

    def measure(mode):
        pat.parm("mode").set(mode)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        before = pat.geometry().points()
        after = w.geometry().points()
        outer_b, outer_a, diffs, center = [], [], [], None
        for pb, pa in zip(before, after):
            x, _, z = pb.position()
            r = math.hypot(x, z)
            cb, ca = pb.attribValue("Cd")[0], pa.attribValue("Cd")[0]
            if r < 1e-6:
                center = abs(cb - ca)
            if 0.9 < r < 1.8:
                outer_b.append(cb)
                outer_a.append(ca)
                diffs.append(abs(cb - ca))
        return statistics.pstdev(outer_b), statistics.pstdev(outer_a), statistics.mean(diffs), center

    rb, ra, rdiff, rc = measure(0)  # 同心円
    sb, sa, sdiff, sc = measure(1)  # 放射
    assert rc is not None and rc < 1e-5 and sc < 1e-5, f"中心の色が変わった ({rc}, {sc})"
    assert ra < 0.4 * rb, f"同心円が薄まらない(ばらつき {rb:.3f} → {ra:.3f})"
    assert sdiff < 0.02, f"放射の模様が崩れた(差の平均 {sdiff:.4f})"
    return [f"中心は不変・同心円のばらつき {rb:.3f} → {ra:.3f}・放射の模様の差の平均 {sdiff:.4f}(strength 0.3・16 点)"]


if __name__ == "__main__":
    for line in run():
        print(line)
