# 渦巻き(角度と距離を混ぜる)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/spiral-pattern/build.py
# 組むもの: /obj/spiral_pattern(geo)の中に sphere(polymesh)→ normal(点)→ attribwrangle(Points・snippet.vex)
import math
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

    geo = hou.node("/obj").createNode("geo", "spiral_pattern")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(96)
    sphere.parm("cols").set(128)
    normal = geo.createNode("normal")
    normal.setInput(0, sphere)
    normal.parm("type").set("typepoint")

    w = geo.createNode("attribwrangle", "pattern")
    w.setInput(0, normal)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "scale", "Scale", 1.7)
    add_float(w, "phase", "Phase", 0.0)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert all(n in names for n in ("value", "accent", "Cd", "N")), names
    vals = [p.attribValue("value") for p in g.points()]
    accs = [p.attribValue("accent") for p in g.points()]
    assert all(0.0 <= v <= 1.0 for v in vals)
    assert max(vals) - min(vals) > 0.15 or max(accs) > 0.5, (min(vals), max(vals), max(accs))
    before = [p.attribValue("Cd") for p in g.points()]

    # 位相を進めると模様が動き、2π で元に戻る
    w.parm("phase").set(1.5)
    w.cook(force=True)
    moved = max(abs(a[i] - b[i]) for a, b in zip(before, [p.attribValue("Cd") for p in g.points()]) for i in range(3))
    w.parm("phase").set(2 * math.pi)
    w.cook(force=True)
    # 渦の中心(真上と真下の極)は角度が定まらず、位相をわずかにずらすだけで色が変わる。その 2 点は除いて比べる
    diffs = [max(abs(a[i] - b[i]) for i in range(3)) for a, b in zip(before, [p.attribValue("Cd") for p in g.points()])]
    far = sorted(diffs)[:-2]
    back = max(far)
    assert moved > 0.01, moved
    assert back < 1e-3, back
    return [f"value {min(vals):.2f}〜{max(vals):.2f}・accent 最大 {max(accs):.2f}・phase 1.5 で色が最大 {moved:.3f} 動き 2π で戻る(差 {back:.1e})"]


if __name__ == "__main__":
    for line in run():
        print(line)
