# トルシェのタイルのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/truchet-tiles/build.py
# 組むもの: /obj/truchet_tiles(geo)の中に grid(ZX 面・8 × 8・161 × 161。点の間隔 0.05)→ attribwrangle(Points・snippet.vex)
# 確かめ方: どのセルでも「辺の中点」は弧の上(= 隣のセルと線がつながる)、「セルの中心」は線の外。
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

    geo = hou.node("/obj").createNode("geo", "truchet_tiles")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(8)
    grid.parm("sizey").set(8)
    grid.parm("rows").set(161)
    grid.parm("cols").set(161)
    w = geo.createNode("attribwrangle", "truchet")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "cell", "Cell", 1.0)
    add_float(w, "width", "Width", 0.12)
    add_float(w, "seed", "Seed", 3.0)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "line" in names and "flip" in names, names

    def frac(v):
        return v - int(v // 1)

    mids, centers, flips = [], [], {}
    for p in g.points():
        x, _, z = p.position()
        fx, fz = round(frac(x), 3) % 1.0, round(frac(z), 3) % 1.0
        if abs(x) > 3.9 or abs(z) > 3.9:
            continue
        cell = (int(x // 1), int(z // 1))
        flips[cell] = p.attribValue("flip")
        # 辺の中点: 一方が 0.5、もう一方が 0(セルの縁)
        if (fx == 0.5 and fz == 0.0) or (fx == 0.0 and fz == 0.5):
            mids.append(p.attribValue("dist"))
        if fx == 0.5 and fz == 0.5:
            centers.append(p.attribValue("line"))
    assert len(mids) > 100 and len(centers) > 40, (len(mids), len(centers))
    assert max(mids) < 1e-4, f"辺の中点が弧の上にない(最大の距離 {max(mids):.4f})"
    assert max(centers) == 0.0, "セルの中心に線がある"
    share = sum(flips.values()) / len(flips)
    assert 0.3 < share < 0.7, f"向きが片寄っている(反転の割合 {share:.2f})"
    return [f"辺の中点 {len(mids)} 点すべて弧の上(距離 < 1e-4)・セルの中心 {len(centers)} 点は線の外・反転 {share * 100:.0f}%({len(flips)} セル)"]


if __name__ == "__main__":
    for line in run():
        print(line)
