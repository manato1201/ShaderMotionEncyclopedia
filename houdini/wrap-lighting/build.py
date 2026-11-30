# 回り込む光(ラップ照明)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/wrap-lighting/build.py
# 組むもの: /obj/wrap_lighting(geo)の中に sphere(polymesh)→ normal(点)→ attribwrangle(Points・snippet.vex)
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

    geo = hou.node("/obj").createNode("geo", "wrap_lighting")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(64)
    sphere.parm("cols").set(96)
    normal = geo.createNode("normal")
    normal.setInput(0, sphere)
    normal.parm("type").set("typepoint")

    w = geo.createNode("attribwrangle", "wrap")
    w.setInput(0, normal)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.FloatParmTemplate("light_dir", "Light Direction", 3, default_value=(1.0, 0.0, 0.0)))
    add_parm(w, hou.FloatParmTemplate("wrap", "Wrap", 1, default_value=(0.5,)))
    add_parm(w, hou.FloatParmTemplate("scatter", "Scatter", 1, default_value=(0.6,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert all(n in names for n in ("lambert", "wrap", "extra", "Cd")), names
    pts = g.points()
    L = hou.Vector3(1, 0, 0)
    ndl = lambda p: hou.Vector3(p.attribValue("N")).dot(L)

    # 光の正面はどちらも 1(明るい側の最大は変わらない)
    front = max(pts, key=ndl)
    assert abs(front.attribValue("wrap") - 1.0) < 1e-3 and abs(front.attribValue("lambert") - 1.0) < 1e-3
    # N·L = 0(ふつうの拡散の境目)では wrap = w / (1 + w) = 1/3
    term = min(pts, key=lambda p: abs(ndl(p)))
    term_wrap = term.attribValue("wrap")
    assert abs(term_wrap - 0.5 / 1.5) < 0.03, term_wrap
    # 光が届く点が増える(影の側へ回り込む)
    lit_l = sum(1 for p in pts if p.attribValue("lambert") > 1e-4)
    lit_w = sum(1 for p in pts if p.attribValue("wrap") > 1e-4)
    assert lit_w > lit_l, (lit_l, lit_w)
    # N·L < −w の点は 0 のまま
    deep = [p.attribValue("wrap") for p in pts if ndl(p) < -0.55]
    assert deep and max(deep) == 0.0
    # w = 0 ならふつうの拡散と同じ
    w.parm("wrap").set(0.0)
    w.cook(force=True)
    same = max(abs(p.attribValue("wrap") - p.attribValue("lambert")) for p in w.geometry().points())
    assert same < 1e-6, same
    return [f"光が届く点 lambert/wrap = {lit_l}/{lit_w}・境目の wrap {term_wrap:.3f}(= w/(1+w))・w 0 で拡散と一致"]


if __name__ == "__main__":
    for line in run():
        print(line)
