# 重なりの配置を組んで cook し、点の位置と複写後の大きさを確かめる(hython で実行)。
#   hython houdini/occlusion-overlap/build.py
# 組むもの: /obj/occlusion_overlap(geo) の中に
#   points(attribwrangle・Detail・snippet.vex)と box(0.9 x 1 x 0.9)を copytopoints で複写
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

    geo = hou.node("/obj").createNode("geo", "occlusion_overlap")

    points = geo.createNode("attribwrangle", "points")
    points.parm("class").set("detail")
    points.parm("snippet").set(vex)
    add_float(points, "gather", "Gather", 1.0)
    add_float(points, "spread_step", "Spread Step", 1.2)
    add_float(points, "overlap_step", "Overlap Step", 0.18)
    add_float(points, "depth_step", "Depth Step", 0.8)

    box = geo.createNode("box", "box")
    box.parm("sizex").set(0.9)
    box.parm("sizey").set(1.0)
    box.parm("sizez").set(0.9)

    copy = geo.createNode("copytopoints", "copy")
    copy.setInput(0, box)
    copy.setInput(1, points)
    copy.setDisplayFlag(True)

    widths = {}
    for gather in (0.0, 1.0):
        points.parm("gather").set(gather)
        points.cook(force=True)
        assert not points.errors(), points.errors()
        g = points.geometry()
        pts = g.points()
        assert len(pts) == 5, f"gather {gather}: 点が 5 つでない ({len(pts)})"
        names = [a.name() for a in g.pointAttribs()]
        for name in ("height", "rank", "scale", "Cd"):
            assert name in names, f"gather {gather}: 属性 {name} がない {names}"
        step = 1.2 if gather == 0.0 else 0.18
        for i, pt in enumerate(pts):
            p = pt.position()
            assert abs(p.x() - (i - 2) * step) < 1e-5, (gather, i, p)
            assert abs(p.z() - (2 - i) * 0.8) < 1e-5, (gather, i, p)
            assert abs(pt.attribValue("height") - (1.2 + 0.3 * i)) < 1e-5, (gather, i)
            assert pt.attribValue("rank") == i, (gather, i)

        copy.cook(force=True)
        assert not copy.errors(), copy.errors()
        bbox = copy.geometry().boundingBox()
        widths[gather] = bbox.sizevec().x()
        # 箱の幅 0.9 + 中心の広がり。gather 1 では重なって全体が細くなる
        assert abs(widths[gather] - (0.9 + 4 * step)) < 1e-4, (gather, widths[gather])
        assert abs(bbox.maxvec().y() - 2.4) < 1e-4, bbox.maxvec()  # 奥の箱の高さ
        assert abs(bbox.minvec().y()) < 1e-4, bbox.minvec()        # 床の上

    assert widths[1.0] < widths[0.0], widths
    return [
        f"点 5 つ・全体の幅 gather 0/1 = {widths[0.0]:.2f}/{widths[1.0]:.2f}"
        f"(箱幅 0.9 + 中心の広がり)・高さ最大 2.4・奥行き z 1.6 -> -1.6"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
