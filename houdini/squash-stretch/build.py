# つぶれと伸びのラングルを組んで cook し、外形の大きさで体積が保たれること・接地でつぶれ空中で伸びることを確かめる(hython で実行)。
#   hython houdini/squash-stretch/build.py
# 組むもの: /obj/squash_stretch(geo)の中に sphere(polymesh・半径 0.32)→ attribwrangle(Points・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
R, H, AIR, CONTACT, K, Q = 0.32, 1.5, 0.88, 0.12, 0.35, 0.42


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    geo = hou.node("/obj").createNode("geo", "squash_stretch")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(48)
    sphere.parm("cols").set(64)
    for a in "xyz":
        sphere.parm("rad" + a).set(R)
    w = geo.createNode("attribwrangle", "squash")
    w.setInput(0, sphere)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for name, label, v in (("radius", "Radius", R), ("height", "Height", H), ("air", "Air", AIR),
                           ("contact", "Contact", CONTACT), ("stretch", "Stretch", K), ("squash", "Squash", Q)):
        add_float(w, name, label, v)
    w.setDisplayFlag(True)

    def bbox(seconds):
        hou.setTime(seconds)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return w.geometry().boundingBox()

    # 頂点(速さ 0)では sy = 1。その外形を基準の大きさにする(多角形の球は外形が半径ちょうどにならないため)
    base = bbox(AIR / 2).sizevec()
    assert abs(base[1] - 2 * R) < 1e-4, f"頂点で縦の大きさが 2R でない {base}"

    def pose(seconds):
        bb = bbox(seconds)
        size = bb.sizevec()
        return bb.minvec()[1], size[0] / base[0], size[1] / base[1], size[2] / base[2]

    rows = {}
    for label, t in (("頂点", AIR / 2), ("落下の途中", AIR * 0.8), ("接地の中ほど", AIR + CONTACT / 2), ("上昇の途中", AIR + CONTACT + AIR * 0.2)):
        bottom, sx, sy, sz = pose(t)
        assert abs(sx * sy * sz - 1) < 1e-4, f"{label}: 体積の比 {sx * sy * sz:.4f} が 1 でない"
        rows[label] = (bottom, sx, sy)
    assert abs(rows["頂点"][2] - 1) < 1e-3, "頂点で形が戻っていない"
    assert rows["落下の途中"][2] > 1.15 and rows["上昇の途中"][2] > 1.15, "速いところで縦に伸びていない"
    assert abs(rows["接地の中ほど"][2] - (1 - Q)) < 1e-3, "接地の中ほどで 1 − q までつぶれていない"
    assert abs(rows["接地の中ほど"][0]) < 1e-4, "つぶれたとき底が地面から離れている"
    return [
        "縦の倍率 " + " / ".join(f"{k} {v[2]:.3f}" for k, v in rows.items())
        + "・外形の 3 辺の比の積はどれも 1(±0.0001)・接地の底の高さ "
        + f"{rows['接地の中ほど'][0]:.5f}"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
