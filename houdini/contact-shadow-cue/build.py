# 接地の影のノードを組んで cook し、球の高さで影の濃さと広がりが変わることを確かめる(hython で実行)。
#   hython houdini/contact-shadow-cue/build.py
# 組むもの: /obj/contact_shadow(geo)の中に grid(床・ZX 平面)→ attribwrangle(Points・snippet.vex)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
LOOP, MAXH, R, STRENGTH = 6.0, 1.2, 0.4, 1.6


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)
    geo = hou.node("/obj").createNode("geo", "contact_shadow")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(4)
    grid.parm("sizey").set(4)
    grid.parm("rows").set(81)
    grid.parm("cols").set(81)

    w = geo.createNode("attribwrangle", "contact_shadow")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "loop", "Loop", LOOP)
    add_float(w, "max_height", "Max Height", MAXH)
    add_float(w, "radius", "Radius", R)
    add_float(w, "strength", "Strength", STRENGTH)
    w.setDisplayFlag(True)

    def sample(seconds):
        hou.setFrame(seconds * hou.fps() + 1)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        pts = w.geometry().points()
        occ = [(p.position(), p.attribValue("occ")) for p in pts]
        peak = max(o for _, o in occ)
        # 影の広がり: 床の中心からの距離で、遮蔽がピークの半分以上ある範囲の半径
        half = max(math.hypot(pos[0], pos[2]) for pos, o in occ if o >= peak * 0.5)
        h = pts[0].attribValue("height")
        return h, peak, half

    h0, peak0, half0 = sample(0.0)       # 床に接している
    h1, peak1, half1 = sample(LOOP / 2)  # いちばん高い
    h2, peak2, half2 = sample(LOOP)      # 1 周して元に戻る
    assert abs(h0) < 1e-6 and abs(h1 - MAXH) < 1e-6, (h0, h1)
    assert peak0 > peak1 * 3, f"接地しているときの影がいちばん高いときより十分濃くない {peak0} / {peak1}"
    assert half1 > half0 * 2, f"高いときの影が十分広がっていない {half0} / {half1}"
    assert abs(peak2 - peak0) < 1e-5 and abs(half2 - half0) < 1e-5, "ループの頭と尻で影が一致しない"
    cd = [p.attribValue("Cd")[0] for p in w.geometry().points()]
    assert min(cd) >= 0.1 - 1e-6, min(cd)
    return [
        f"H 0 → {h1:.1f}: 遮蔽のピーク {peak0:.3f} → {peak1:.3f}・半分の濃さの半径 {half0:.2f} → {half1:.2f}・ループで一致"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
