# 日の弧と影のラングルを組んで cook し、影の長さ = 高さ / tan(仰角)・影の向きが回ることを確かめる(hython で実行)。
#   hython houdini/sun-arc-shadow/build.py
# 組むもの: /obj/sun_arc(geo)の中に add(柱の先端の 1 点)→ attribwrangle(Points・snippet.vex)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
H, LOOP, TILT, PHI_FROM, PHI_TO = 2.2, 12.0, 30.0, -15.0, 195.0


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    geo = hou.node("/obj").createNode("geo", "sun_arc")
    add = geo.createNode("add")
    add.parm("points").set(1)
    add.parmTuple("pt0").set((0.0, H, 0.0))
    w = geo.createNode("attribwrangle", "sun")
    w.setInput(0, add)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for name, label, v in (("loop", "Loop", LOOP), ("tilt", "Tilt", TILT),
                           ("phi_from", "Phi From", PHI_FROM), ("phi_to", "Phi To", PHI_TO)):
        add_float(w, name, label, v)
    w.setDisplayFlag(True)

    def at(seconds):
        hou.setTime(seconds)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        p = w.geometry().points()[0]
        return p.position(), p.attribValue("elevation"), p.attribValue("shadow_len")

    rows = []
    for t in (2.0, 3.0, 4.5, 6.0, 7.5, 9.0, 10.0):
        pos, el, length = at(t)
        assert el > 0, f"t={t}: 太陽が地平の下"
        want = H / math.tan(math.radians(el))
        assert abs(length - want) < 1e-4, f"t={t}: 影の長さ {length:.4f} が h/tan(仰角) = {want:.4f} と違う"
        assert abs(pos[1]) < 1e-5, "影の先端が床にない"
        rows.append((t, el, length, math.degrees(math.atan2(pos[2], pos[0]))))
    # 南中(t = 6、φ = 90°)の仰角は 90° − λ、影は手前(+Z)へまっすぐ
    noon = rows[3]
    assert abs(noon[1] - (90 - TILT)) < 1e-3 and abs(noon[3] - 90) < 1e-3, noon
    lens = [r[2] for r in rows]
    assert lens[0] > lens[3] < lens[-1], f"朝夕が昼より長くない {lens}"
    ang = [r[3] for r in rows]
    assert all(a > b for a, b in zip(ang, ang[1:])), f"影の向きが西 → 手前 → 東へ回っていない {ang}"
    _, el0, len0 = at(0.0)
    assert el0 < 0 and len0 == -1, "ループの頭が夜になっていない"
    return [
        "影の長さ = h/tan(仰角) が 7 つの時刻で一致・"
        + " / ".join(f"t{r[0]:g} 仰角 {r[1]:.1f}° 影 {r[2]:.2f}" for r in (rows[0], rows[3], rows[-1]))
        + f"・影の向き {ang[0]:.0f}° → {ang[-1]:.0f}°(XZ 平面)・t0 は夜"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
