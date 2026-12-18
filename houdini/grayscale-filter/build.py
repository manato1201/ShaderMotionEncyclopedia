# グレースケールのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/grayscale-filter/build.py
# 組むもの: /obj/grayscale_filter(geo) の中に add(空)→ attribwrangle(Detail・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
LOOP = 6.0


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "grayscale_filter")
    add = geo.createNode("add")
    w = geo.createNode("attribwrangle", "grayscale_filter")
    w.setInput(0, add)
    w.parm("class").set("detail")
    w.parm("snippet").set(vex)
    add_float(w, "time", "Time", 0.0)
    add_float(w, "loop_seconds", "Loop Seconds", 6.0)
    add_float(w, "on", "On", 1.0)
    add_float(w, "amount", "Amount", 1.0)
    add_float(w, "contrast", "Contrast", 1.05)
    w.setDisplayFlag(True)

    def cook(time, on):
        w.parm("time").set(time)
        w.parm("on").set(on)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return w.geometry()

    g = cook(0.0, 1.0)
    pts = g.points()
    assert len(pts) == 336, f"点の数が 336 でない ({len(pts)})"
    names = [a.name() for a in g.pointAttribs()]
    for name in ("Cd", "alpha"):
        assert name in names, f"属性 {name} がない ({names})"
    cd0 = [tuple(p.attribValue("Cd")) for p in pts]

    # ループ: time=LOOP は time=0 と同じ絵
    g_loop = cook(LOOP, 1.0)
    cd_loop = [tuple(p.attribValue("Cd")) for p in g_loop.points()]
    for a, b in zip(cd0, cd_loop):
        assert all(abs(x - y) < 1e-4 for x, y in zip(a, b)), f"ループの頭と尻が一致しない ({a} / {b})"

    # 比較 off: on=0 では絵が変わる
    g_off = cook(0.0, 0.0)
    cd_off = [tuple(p.attribValue("Cd")) for p in g_off.points()]
    diff = max(abs(x - y) for a, b in zip(cd0, cd_off) for x, y in zip(a, b))
    assert diff > 0.01, f"on/off で絵が変わっていない (最大差 {diff})"

    return [f"点 336 個・Cd/alpha あり・time 0/{LOOP:.0f} 一致・on/off 最大差 {diff:.3f}"]


if __name__ == "__main__":
    for line in run():
        print(line)
