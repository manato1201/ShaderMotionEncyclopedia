# 頂点の波(旗のはためき)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/vertex-wave-flag/build.py
# 組むもの: /obj/vertex_wave_flag(geo)の中に grid(XY・1.9 × 1.05)→ attribwrangle(Points・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def zs(node):
    return [(p.attribValue("u"), p.position()[2]) for p in node.geometry().points()]


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "vertex_wave_flag")
    grid = geo.createNode("grid")
    grid.parm("orient").set("xy")
    grid.parm("sizex").set(1.9)
    grid.parm("sizey").set(1.05)
    grid.parm("rows").set(41)
    grid.parm("cols").set(73)

    w = geo.createNode("attribwrangle", "wave")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for name, label, val in (("width", "Width", 1.9), ("height", "Height", 1.05), ("amp", "Amplitude", 0.16),
                             ("waves", "Waves", 1.4), ("flutter", "Flutter", 0.015), ("loop", "Loop", 4.0)):
        add_float(w, name, label, val)
    w.setDisplayFlag(True)

    hou.setTime(0.3)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    a = zs(w)
    # 竿の側(u = 0)は動かない
    root = max(abs(z) for u, z in a if u < 1e-6)
    assert root < 1e-6, root
    # 先端の側ほど大きく振れる(根元の 1/4 と先端の 1/4 の最大の振れ)
    near = max(abs(z) for u, z in a if u < 0.25)
    far = max(abs(z) for u, z in a if u > 0.75)
    assert far > near * 3, (near, far)
    # 時間が進むと形が変わり、loop 秒後には元に戻る
    hou.setTime(1.1)
    w.cook(force=True)
    b = zs(w)
    moved = max(abs(z0 - z1) for (_, z0), (_, z1) in zip(a, b))
    assert moved > 0.05, moved
    hou.setTime(0.3 + 4.0)
    w.cook(force=True)
    c = zs(w)
    back = max(abs(z0 - z1) for (_, z0), (_, z1) in zip(a, c))
    assert back < 1e-4, back
    hou.setTime(0.0)
    return [f"根元の振れ {root:.1e}・振れ幅 根元側/先端側 = {near:.3f}/{far:.3f}・t 0.3→1.1 で最大 {moved:.3f} 動く・4 秒後に一致(誤差 {back:.1e})"]


if __name__ == "__main__":
    for line in run():
        print(line)
