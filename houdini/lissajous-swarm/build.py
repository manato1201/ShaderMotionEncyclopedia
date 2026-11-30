# リサージュの群れのノードを組んで cook し、ループで元に戻ること・門の開口を通ること・軌道がばらけることを確かめる(hython で実行)。
#   hython houdini/lissajous-swarm/build.py
# 組むもの: /obj/lissajous_swarm(geo)の中に line(24 点)→ attribwrangle(Points・snippet.vex)
#           box → copytopoints(箱を各点へ、N の向きへ)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
N, LOOP, SEED = 24, 12.0, 11.0
AMP, CENTER = (0.9, 0.5, 2.4), (0.0, 1.25, 0.0)
GATE_HALF_W, GATE_H = 1.14, 2.35  # 門の開口(内側の半幅と高さ)


def add_parm(node, name, default):
    ptg = node.parmTemplateGroup()
    vals = default if isinstance(default, tuple) else (default,)
    ptg.append(hou.FloatParmTemplate(name, name.title(), len(vals), default_value=vals))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)
    geo = hou.node("/obj").createNode("geo", "lissajous_swarm")
    line = geo.createNode("line")
    line.parm("points").set(N)
    w = geo.createNode("attribwrangle", "swarm")
    w.setInput(0, line)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, "loop", LOOP)
    add_parm(w, "seed", SEED)
    add_parm(w, "amp", AMP)
    add_parm(w, "center", CENTER)
    box = geo.createNode("box")
    box.parm("sizex").set(0.09)
    box.parm("sizey").set(0.07)
    box.parm("sizez").set(0.22)
    copy = geo.createNode("copytopoints")
    copy.setInput(0, box)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    def at(seconds):
        hou.setFrame(seconds * hou.fps() + 1)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return [p.position() for p in w.geometry().points()]

    p0, p_end = at(0.0), at(LOOP)
    assert max((a - b).length() for a, b in zip(p0, p_end)) < 1e-4, "ループの頭と尻で位置が一致しない"
    crossings = 0
    for i in range(int(LOOP * 24)):
        for p in at(i / 24):
            if abs(p[2]) < 0.1:
                crossings += 1
                assert abs(p[0]) < GATE_HALF_W and 0 < p[1] < GATE_H, f"門の開口の外を通った {p}"
    freqs = {tuple(int(round(c)) for c in p.attribValue("freq")) for p in w.geometry().points()}
    assert len(freqs) >= 6, f"周波数の組がばらけていない {freqs}"
    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    assert len(copy.geometry().prims()) == N * len(box.geometry().prims())
    return [f"{N} 匹: t=0 と {LOOP:g}s で一致・門の面を通った {crossings} 回すべて開口の内側・周波数の組 {len(freqs)} 種・箱 {N} 個"]


if __name__ == "__main__":
    for line in run():
        print(line)
