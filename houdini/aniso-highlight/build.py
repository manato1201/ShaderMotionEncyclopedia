# 異方性の鏡面のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/aniso-highlight/build.py
# 組むもの: /obj/aniso_highlight(geo)の中に grid(ZX 面・2×2・81×81)→ normal(点)→ attribwrangle(Points・snippet.vex)
# 円盤の代わりに格子を使い、中心から半径 1 以内の点だけを数える。
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def add_parm(node, template):
    ptg = node.parmTemplateGroup()
    ptg.append(template)
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "aniso_highlight")
    grid = geo.createNode("grid")
    grid.parm("sizex").set(2)
    grid.parm("sizey").set(2)
    grid.parm("rows").set(81)
    grid.parm("cols").set(81)
    normal = geo.createNode("normal")
    normal.setInput(0, grid)
    normal.parm("type").set("typepoint")

    w = geo.createNode("attribwrangle", "aniso")
    w.setInput(0, normal)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    # 光は +X 側の斜め 45° 上から、カメラは真上の遠く。中間ベクトル H は法線から 22.5° 傾き、円盤の面に落とすと +X の向き
    add_parm(w, hou.FloatParmTemplate("cam_pos", "Camera Position", 3, default_value=(0.0, 50.0, 0.0)))
    add_parm(w, hou.FloatParmTemplate("light_dir", "Light Direction", 3, default_value=(1.0, 1.0, 0.0)))
    add_parm(w, hou.FloatParmTemplate("shininess", "Shininess", 1, default_value=(150.0,)))
    add_parm(w, hou.IntParmTemplate("aniso", "Anisotropic", 1, default_value=(1,)))
    w.setDisplayFlag(True)

    def hits():
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "spec" in names and "tangentu" in names and "Cd" in names, names
        out = []
        for p in g.points():
            x, _, z = p.position()
            r = math.hypot(x, z)
            if 0.05 < r <= 1.0 and p.attribValue("spec") > 0.5:
                out.append((x, z, r))
        return out

    w.parm("aniso").set(1)
    a = hits()
    w.parm("aniso").set(0)
    b = hits()

    # 異方性: 光る点は中心を通る X 軸の帯(筋に直交する向き)に並ぶ
    assert len(a) > 100, f"異方性で光る点が少ない ({len(a)})"
    off_axis = max(math.degrees(math.asin(abs(z) / r)) for x, z, r in a)
    assert off_axis < 20.0, f"光る点が X 軸の帯から外れている(最大 {off_axis:.1f}°)"
    xs = [x for x, z, r in a]
    assert min(xs) < -0.8 and max(xs) > 0.8, f"帯が円盤の端から端まで伸びていない ({min(xs):.2f}..{max(xs):.2f})"
    # 丸いハイライト: 平らな円盤では法線が一定なので、H から 22.5° 離れていると光らない
    assert len(b) == 0, f"N·H で平らな円盤が光った ({len(b)})"
    return [f"spec>0.5 の点 異方性 {len(a)}(X 軸の帯 ±{off_axis:.1f}°・x {min(xs):.2f}..{max(xs):.2f})/ N·H {len(b)}・属性 tangentu/spec/Cd あり"]


if __name__ == "__main__":
    for line in run():
        print(line)
