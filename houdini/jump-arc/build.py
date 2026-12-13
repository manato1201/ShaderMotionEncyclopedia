# ジャンプの放物線を組んで、jump_u ごとの高さと縦速度が式どおりかを確かめる(hython で実行)。
#   hython houdini/jump-arc/build.py
# 組むもの: /obj/jump_arc(geo) の中に sphere(polymesh)→ attribwrangle(Points・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "jump_arc")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(12)
    sphere.parm("cols").set(24)

    w = geo.createNode("attribwrangle", "jump_arc")
    w.setInput(0, sphere)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "jump_u", "Jump U", 0.0)
    add_float(w, "jump_height", "Jump Height", 1.8)
    add_float(w, "air_time", "Air Time", 2.0)
    w.setDisplayFlag(True)

    base_y = [p.position()[1] for p in sphere.geometry().points()]
    # (jump_u, 期待する高さ, 期待する縦速度) 高さ 1.8・滞空 2.0 秒
    cases = [
        (0.0, 0.0, 3.6),
        (0.25, 1.35, 1.8),
        (0.5, 1.8, 0.0),
        (1.0, 0.0, -3.6),
    ]
    rows = []
    for u, want_h, want_v in cases:
        w.parm("jump_u").set(u)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "jump_h" in names and "jump_v" in names, names
        for p, y0 in zip(g.points(), base_y):
            assert abs(p.position()[1] - y0 - want_h) < 1e-5, (u, p.position()[1], y0)
            assert abs(p.attribValue("jump_h") - want_h) < 1e-5, (u, p.attribValue("jump_h"))
            assert abs(p.attribValue("jump_v") - want_v) < 1e-5, (u, p.attribValue("jump_v"))
        rows.append(f"u {u}: 高さ {want_h}・縦速度 {want_v}")
    return [" / ".join(rows) + "(頂点 u 0.5 で高さ 1.8・縦速度 0)"]


if __name__ == "__main__":
    for line in run():
        print(line)
