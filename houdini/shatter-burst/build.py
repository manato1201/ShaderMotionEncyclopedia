# 砕けて飛び散るノードを組んで cook し、自作の分割で体積が保たれること・破片が平らに着地して床に乗ることを確かめる(hython で実行)。
#   hython houdini/shatter-burst/build.py
# 組むもの: /obj/shatter_burst(geo)の中に attribwrangle(Detail・snippet.vex。入力なし)
#           box(1 × 1 × 1)→ copytopoints(v@scale と p@orient で破片を置く)
# Voronoi Fracture SOP(voronoifracture)は Houdini 22.0 にあるが、ここでは使わない(分け方を式で決めて t だけで再現するため)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
SIZE, COUNT, BURST = (0.9, 0.9, 0.9), 24, 1.0


def add_parm(node, name, default, integer=False):
    ptg = node.parmTemplateGroup()
    vals = default if isinstance(default, tuple) else (default,)
    T = hou.IntParmTemplate if integer else hou.FloatParmTemplate
    ptg.append(T(name, name.title(), len(vals), default_value=vals))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    assert "voronoifracture" in hou.sopNodeTypeCategory().nodeTypes()   # 名前の確認だけ(使わない)
    hou.setFps(24)
    geo = hou.node("/obj").createNode("geo", "shatter_burst")
    w = geo.createNode("attribwrangle", "shatter")
    w.parm("class").set("detail")
    w.parm("snippet").set(vex)
    add_parm(w, "size", SIZE)
    add_parm(w, "count", COUNT, integer=True)
    add_parm(w, "seed", 5, integer=True)
    add_parm(w, "gravity", 9.8)
    add_parm(w, "origin", (0.0, 0.2, 0.0))
    add_parm(w, "speed_min", 1.4)
    add_parm(w, "speed_max", 2.6)
    add_parm(w, "lift", 2.2)
    add_parm(w, "burst", BURST)
    add_parm(w, "slide", 0.3)
    add_parm(w, "friction", 5.0)
    box = geo.createNode("box")
    copy = geo.createNode("copytopoints")
    copy.setInput(0, box)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    def at(seconds):
        hou.setFrame(seconds * hou.fps() + 1)
        copy.cook(force=True)
        assert not w.errors() and not copy.errors(), (w.errors(), copy.errors())
        return w.geometry().points()

    pts = at(0.5)
    assert len(pts) == COUNT, len(pts)
    vol = sum(p.attribValue("scale")[0] * p.attribValue("scale")[1] * p.attribValue("scale")[2] for p in pts)
    assert abs(vol - SIZE[0] * SIZE[1] * SIZE[2]) < 1e-5, f"破片の体積の合計 {vol} が箱と一致しない"
    for p in pts:
        assert (p.position() - hou.Vector3(p.attribValue("rest_center"))).length() < 1e-6, "破裂の前に破片が動いている"
    bb0 = copy.geometry().boundingBox()
    assert abs(bb0.minvec()[1]) < 1e-5 and abs(bb0.maxvec()[1] - SIZE[1]) < 1e-5, "破裂の前に箱の形になっていない"

    pts = at(4.0)
    assert max(p.attribValue("land_time") for p in pts) + BURST < 4.0, "4 秒で全部が着地していない"
    for p in pts:
        assert abs(p.position()[1] - p.attribValue("land_half")) < 1e-5, "着地した破片の高さが半分の大きさでない"
        q = p.attribValue("orient")
        ang = 2 * math.acos(min(1.0, abs(q[3])))
        quarter = ang / (math.pi / 2)
        assert abs(quarter - round(quarter)) < 1e-3, f"着地の向きが 90° の倍数でない {math.degrees(ang):.2f}°"
    bb = copy.geometry().boundingBox()
    assert abs(bb.minvec()[1]) < 1e-4, f"着地した破片が床に乗っていない(最も低い点 {bb.minvec()[1]})"
    spread = max(math.hypot(p.position()[0], p.position()[2]) for p in pts)
    assert spread > 1.0, spread
    return [
        f"自作の分割 {COUNT} 個・体積の合計 {vol:.4f}(箱 {SIZE[0] ** 3:.4f})・4.0s で全部が 90° の倍数の向きで床に着地(最も低い点 {bb.minvec()[1]:.5f})・"
        f"最も遠い破片 {spread:.2f}"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
