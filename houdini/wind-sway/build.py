# 風の揺れのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/wind-sway/build.py
# 組むもの: /obj/wind_sway(geo)の中に
#   attribwrangle「blades」(Detail・草の線を 24 本作る: 根元を X に 0.1 m 間隔、1 本 7 点)
#   → attribwrangle「sway」(Points・snippet.vex)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
LOOP = 6.0

BLADES = """
// 草の線を作る(根元は X に並べ、1 本 7 点の折れ線)
for (int b = 0; b < 24; b++) {
    vector root = set(b * 0.1 - 1.15, 0.0, 0.0);
    int prim = addprim(0, "polyline");
    for (int k = 0; k <= 6; k++) {
        float y = k / 6.0;
        int pt = addpoint(0, root + set(0.0, y * 0.5, 0.0));
        setpointattrib(0, "y01", pt, y);
        setpointattrib(0, "hgt", pt, 0.5);
        setpointattrib(0, "root", pt, root);
        setpointattrib(0, "blade", pt, b);
        addvertex(0, prim, pt);
    }
}
"""


def add_parm(node, template):
    ptg = node.parmTemplateGroup()
    ptg.append(template)
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "wind_sway")
    blades = geo.createNode("attribwrangle", "blades")
    blades.parm("class").set("detail")
    blades.parm("snippet").set(BLADES)

    w = geo.createNode("attribwrangle", "sway")
    w.setInput(0, blades)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("strength", "Strength", 1, default_value=(0.7,)))
    add_parm(w, hou.FloatParmTemplate("wave", "Wave", 1, default_value=(2.4,)))
    add_parm(w, hou.FloatParmTemplate("jitter", "Jitter", 1, default_value=(1.6,)))
    add_parm(w, hou.FloatParmTemplate("gusts", "Gusts", 1, default_value=(2.0,)))
    add_parm(w, hou.FloatParmTemplate("loop", "Loop", 1, default_value=(LOOP,)))
    add_parm(w, hou.IntParmTemplate("sway_on", "Sway On", 1, default_value=(1,)))
    add_parm(w, hou.FloatParmTemplate("wind_dir", "Wind Direction", 3, default_value=(1.0, 0.0, 0.0)))
    w.setDisplayFlag(True)

    def sample(t, on):
        hou.setTime(t)
        w.parm("sway_on").set(on)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        out = {}
        for p in g.points():
            b, y = p.attribValue("blade"), p.attribValue("y01")
            root = hou.Vector3(p.attribValue("root"))
            d = p.position() - root
            out[(b, round(y * 6))] = math.hypot(d[0], d[2])  # 横のずれ
        return out

    on = sample(1.1, 1)
    off = sample(1.1, 0)
    roots = max(v for (b, k), v in on.items() if k == 0)
    assert roots < 1e-6, f"根元が動いた ({roots})"
    ratio_on = [on[(b, 6)] / on[(b, 3)] for b in range(24)]
    ratio_off = [off[(b, 6)] / off[(b, 3)] for b in range(24)]
    assert all(abs(r - 4.0) < 0.05 for r in ratio_on), f"on の先と中ほどのずれの比が 4(y²)でない {ratio_on[:3]}"
    assert all(abs(r - 2.0) < 0.05 for r in ratio_off), f"off の比が 2(y)でない {ratio_off[:3]}"
    tips_on = [on[(b, 6)] for b in range(24)]
    tips_off = [off[(b, 6)] for b in range(24)]
    spread_on = max(tips_on) - min(tips_on)
    spread_off = max(tips_off) - min(tips_off)
    assert spread_on > 0.05, f"on で位置による遅れが出ていない (差 {spread_on:.4f})"
    assert spread_off < 1e-6, f"off で全部が同じ位相になっていない (差 {spread_off})"
    later = sample(1.1 + LOOP, 1)
    loop_err = max(abs(later[k] - on[k]) for k in on)
    assert loop_err < 1e-4, f"ループの頭と尻が一致しない ({loop_err})"
    hou.setTime(0)
    return [
        f"根元のずれ 0・先 ÷ 中ほど on {ratio_on[0]:.2f} / off {ratio_off[0]:.2f}・先のずれの幅(24 本)on {spread_on:.3f} m / off {spread_off:.3f} m・{LOOP:.0f}s 後の差 {loop_err:.1e}"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
