# フォロースルーのノードを組んで cook し、先端が遅れ・行き過ぎ・止まることを確かめる(hython で実行)。
#   hython houdini/follow-through/build.py
# 組むもの: /obj/follow_through(geo)の中に line(7 点 = 支点と継ぎ目)→ attribwrangle(Points・snippet.vex)
#           sphere → copytopoints(継ぎ目に玉を置く)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
LINKS = 5
PARMS = {
    "loop": 6.0, "start": 40.0, "move_a_time": 0.4, "move_a": -80.0, "move_b_time": 3.4, "move_b": 80.0,
    "freq": 1.1, "freq_drop": 0.05, "damp_drop": 0.13, "delay": 0.06, "rod_length": 1.0, "link_length": 0.2,
}


def add_float(node, name, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, name.replace("_", " ").title(), 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)
    geo = hou.node("/obj").createNode("geo", "follow_through")
    line = geo.createNode("line")
    line.parm("points").set(LINKS + 2)   # 支点 + 根元の棒の先 + 節 5 つの先
    w = geo.createNode("attribwrangle", "follow")
    w.setInput(0, line)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for k, v in PARMS.items():
        add_float(w, k, v)
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    for a in ("radx", "rady", "radz"):
        sphere.parm(a).set(0.05)
    copy = geo.createNode("copytopoints")
    copy.setInput(0, sphere)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    def at(seconds):
        hou.setFrame(seconds * hou.fps() + 1)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        pts = w.geometry().points()
        return [p.attribValue("angle") for p in pts], [p.position() for p in pts]

    a0, p0 = at(0.0)
    a_mid, _ = at(0.8)       # 振っている途中
    a_over, _ = at(1.4)      # 根元は止まりかけ、先端は行き過ぎ
    a_rest, p_rest = at(3.3)  # 止まった
    a_end, p_end = at(6.0)   # 1 周
    rod0, tip0 = a_mid[0], a_mid[LINKS]
    assert rod0 < tip0 - 10, f"振っている途中で先端が遅れていない 棒 {rod0:.1f} / 先端 {tip0:.1f}"
    assert a_over[LINKS] < -50 and a_over[0] > -42, f"先端が行き過ぎていない {a_over}"
    assert all(abs(a + 40) < 1.0 for a in a_rest), f"3.3 秒で止まっていない {a_rest}"
    assert max(abs(x - y) for x, y in zip(a0, a_end)) < 1e-3, "ループの頭と尻で角度が一致しない"
    seg = [(p_rest[i + 1] - p_rest[i]).length() for i in range(LINKS + 1)]
    assert abs(seg[0] - 1.0) < 1e-5 and all(abs(s - 0.2) < 1e-5 for s in seg[1:]), seg
    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    tip_x = p_rest[-1][0]
    assert abs(tip_x - math.sin(math.radians(40)) * 2.0) < 0.02, tip_x
    return [
        f"t=0.8s 棒 {rod0:.1f}° / 先端 {tip0:.1f}°(遅れ)・t=1.4s 先端 {a_over[LINKS]:.1f}°(行き過ぎ)・"
        f"t=3.3s 全節 −40±1°・節の長さ保持・玉 {LINKS + 2} 個"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
