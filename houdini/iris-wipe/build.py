# アイリスのラングルを組んで cook し、画面の点の格子で円の内外(mask)が主役を中心に閉じて開くことを確かめる(hython で実行)。
#   hython houdini/iris-wipe/build.py
# 組むもの: /obj/iris_cam(cam)・/obj/iris_screen(geo)の中に grid(XY・0..1・点だけ)→ attribwrangle(Points・snippet.vex)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
SUBJECT = (0.8, 1.3, 0.0)
RES = 81


def add_parm(node, template):
    ptg = node.parmTemplateGroup()
    ptg.append(template)
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    cam = hou.node("/obj").createNode("cam", "iris_cam")
    cam.parm("ty").set(1.3)
    cam.parm("tz").set(5.0)
    geo = hou.node("/obj").createNode("geo", "iris_screen")
    grid = geo.createNode("grid")
    grid.parm("type").set("points")
    grid.parm("orient").set("xy")
    grid.parmTuple("size").set((1.0, 1.0))
    grid.parmTuple("t").set((0.5, 0.5, 0.0))
    grid.parm("rows").set(RES)
    grid.parm("cols").set(RES)
    w = geo.createNode("attribwrangle", "iris")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.StringParmTemplate("camera", "Camera", 1, default_value=(cam.path(),)))
    add_parm(w, hou.FloatParmTemplate("subject", "Subject", 3, default_value=SUBJECT))
    add_parm(w, hou.FloatParmTemplate("loop", "Loop", 1, default_value=(10.0,)))
    add_parm(w, hou.FloatParmTemplate("ink", "Ink", 3, default_value=(0.006, 0.007, 0.009)))
    w.setDisplayFlag(True)

    def masks(seconds):
        hou.setTime(seconds)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return [(p.position(), p.attribValue("mask")) for p in w.geometry().points()]

    # 主役の画面上の位置(Python で同じ投影を計算: 縦の画角は aperture と解像度の比から)
    aspect = cam.parm("resx").eval() / cam.parm("resy").eval()
    half_w = cam.parm("aperture").eval() / (2 * cam.parm("focal").eval())   # tan(横の画角 / 2)
    dz = 5.0 - SUBJECT[2]
    cx = 0.5 + (SUBJECT[0] / dz) / half_w * 0.5
    cy = 0.5 + ((SUBJECT[1] - 1.3) / dz) / (half_w / aspect) * 0.5

    full = masks(0.0)
    assert len(full) == RES * RES and all(m == 1 for _, m in full), "t=0 で全部見えていない"
    closed = masks(3.5)
    assert all(m == 0 for _, m in closed), "t=3.5 で閉じきっていない"
    part = masks(2.9)
    inside = [p for p, m in part if m == 1]
    frac = len(inside) / len(part)
    assert 0.01 < frac < 0.5, f"t=2.9 の見える割合 {frac}"
    mx = sum(p[0] for p in inside) / len(inside)
    my = sum(p[1] for p in inside) / len(inside)
    assert abs(mx - cx) < 0.01 and abs(my - cy) < 0.01, f"円の中心 ({mx:.3f}, {my:.3f}) が主役の位置 ({cx:.3f}, {cy:.3f}) でない"
    # 縦横比をそろえた距離で、見える点はどれも同じ半径の内側(真円)
    rad = [math.hypot((p[0] - cx) * aspect, p[1] - cy) for p in inside]
    out = [math.hypot((p[0] - cx) * aspect, p[1] - cy) for p, m in part if m == 0]
    assert max(rad) < min(out) + 1e-6, "円の内外が距離で分かれていない"
    opened = masks(5.2)
    assert all(m == 1 for _, m in opened), "t=5.2 で開ききっていない"
    return [
        f"t=0 全部見える → t=2.9 見える割合 {frac * 100:.1f}%(中心 {mx:.3f}, {my:.3f} = 主役の画面上の位置)→ t=3.5 閉じる → t=5.2 開く・"
        f"{RES}×{RES} 点"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
