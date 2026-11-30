# 視差遮蔽のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/parallax-occlusion/build.py
# 組むもの: /obj/parallax_occlusion(geo)の中に grid(ZX 面・2×2・241×241)→ attribwrangle(Points・snippet.vex)
# 確かめ方: 掘り下げた形(正解)へ hou.Geometry.intersect で視線を撃ち、視差遮蔽の当たり v@pom と比べる。
import math
import os
import statistics

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
VIEW = (0.55, 0.5, 0.67)  # カメラへ向かう向き(仰角およそ 30°)


def add_parm(node, template):
    ptg = node.parmTemplateGroup()
    ptg.append(template)
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "parallax_occlusion")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(2)
    grid.parm("sizey").set(2)
    grid.parm("rows").set(241)
    grid.parm("cols").set(241)

    w = geo.createNode("attribwrangle", "pom")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("size", "Size", 1, default_value=(2.0,)))
    add_parm(w, hou.FloatParmTemplate("depth", "Depth", 1, default_value=(0.12,)))
    add_parm(w, hou.FloatParmTemplate("scale", "Scale", 1, default_value=(6.0,)))
    add_parm(w, hou.IntParmTemplate("steps", "Steps", 1, default_value=(32,)))
    add_parm(w, hou.FloatParmTemplate("view_dir", "View Direction", 3, default_value=VIEW))
    w.setDisplayFlag(True)

    vl = math.sqrt(sum(c * c for c in VIEW))
    V = hou.Vector3(*[c / vl for c in VIEW])

    def errors(steps):
        w.parm("steps").set(steps)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "height" in names and "pom" in names and "rest" in names, names
        pom_err, flat_err = [], []
        pts = g.points()
        n = len(pts)
        for k in range(0, n, 37):  # 間引いて、内側(端から 0.4 より内)の 550 点ほどを見る
            p = pts[k]
            rest = hou.Vector3(p.attribValue("rest"))
            if abs(rest[0]) > 0.6 or abs(rest[2]) > 0.6:
                continue
            pos, nml, uvw = hou.Vector3(), hou.Vector3(), hou.Vector3()
            hit = g.intersect(rest + V * 0.5, -V, pos, nml, uvw)
            if hit < 0:
                continue
            pom = hou.Vector3(p.attribValue("pom"))
            pom_err.append((pom - pos).length())
            flat_err.append((rest - pos).length())  # ずらさない(法線だけ)ときの位置との差
        return statistics.median(pom_err), statistics.median(flat_err), len(pom_err)

    e32, flat, count = errors(32)
    e4, _, _ = errors(4)
    hs = [p.attribValue("height") for p in w.geometry().points()]
    assert min(hs) < 0.05 and max(hs) > 0.8, f"高さの図の幅が足りない ({min(hs):.2f}..{max(hs):.2f})"
    assert count > 300, f"確かめた点が少ない ({count})"
    assert e32 < 0.01, f"視差遮蔽(32 段)の当たりが正解から離れている(中央値 {e32:.4f})"
    assert e32 < e4, f"段を増やしても当たりが正確にならない (4 段 {e4:.4f} / 32 段 {e32:.4f})"
    assert flat > 5 * e32, f"ずらさない位置との差が小さすぎる(確かめになっていない) flat {flat:.4f}"
    return [
        f"当たりの誤差の中央値 32 段 {e32 * 1000:.1f} mm・4 段 {e4 * 1000:.1f} mm・ずらさない {flat * 1000:.1f} mm({count} 点、深さ 0.12・仰角 約 30°)"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
