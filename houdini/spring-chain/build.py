# ばねの連鎖のノードを組んで cook し、遅れと減衰と循環を確かめる(hython で実行)。
#   hython houdini/spring-chain/build.py
# 組むもの: /obj/spring_chain(geo)の中に line(7 点)→ attribwrangle(Points・snippet.vex)
#           box → copytopoints(箱を点の位置へ)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
N, SPACING = 7, 0.55
LOOP, PERIOD, AMPLITUDE, DELAY, DECAY, REST_Y = 6.0, 2.0, 0.42, 0.22, 0.88, 1.1


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)

    geo = hou.node("/obj").createNode("geo", "spring_chain")
    line = geo.createNode("line")
    line.parm("originx").set(-(N - 1) / 2 * SPACING)
    line.parm("dirx").set(1)
    line.parm("diry").set(0)
    line.parm("dist").set((N - 1) * SPACING)
    line.parm("points").set(N)

    w = geo.createNode("attribwrangle", "chain")
    w.setInput(0, line)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for name, label, value in (
        ("period", "Period", PERIOD),
        ("amplitude", "Amplitude", AMPLITUDE),
        ("delay", "Delay", DELAY),
        ("decay", "Decay", DECAY),
        ("restY", "Rest Y", REST_Y),
    ):
        add_float(w, name, label, value)

    box = geo.createNode("box")
    box.parm("sizex").set(0.28)
    box.parm("sizey").set(0.28)
    box.parm("sizez").set(0.28)
    copy = geo.createNode("copytopoints")
    copy.setInput(0, box)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    def offsets_at(seconds):
        hou.setFrame(seconds * hou.fps() + 1)  # $T = ($F - 1) / $FPS
        w.cook(force=True)
        assert not w.errors(), w.errors()
        pts = w.geometry().points()
        return [p.attribValue("offset") for p in pts], [p.attribValue("amplitude") for p in pts]

    # 減衰: 各点の振幅は 0.42·0.88^i
    _, amps = offsets_at(0.0)
    assert len(amps) == N
    for i, a in enumerate(amps):
        assert abs(a - AMPLITUDE * DECAY ** i) < 1e-5, f"点 {i} の振幅 {a}"

    # 遅れ: i 番目の変位は、先頭を i·0.22 秒遅らせて 0.88^i 倍したものと一致する
    t = 0.9
    offs, _ = offsets_at(t)
    for i in range(N):
        head, _ = offsets_at(t - i * DELAY)
        expect = DECAY ** i * head[0]
        assert abs(offs[i] - expect) < 1e-4, f"点 {i}: 変位 {offs[i]} が遅れの式 {expect} と合わない"

    # 振幅の範囲と循環: 変位は振幅を超えず、ループの頭と尻で一致する
    for k in range(25):
        o, _ = offsets_at(LOOP * k / 24)
        assert all(abs(v) <= a + 1e-5 for v, a in zip(o, amps)), f"変位が振幅を超えた {o}"
    head, _ = offsets_at(0.0)
    tail, _ = offsets_at(LOOP)
    assert max(abs(a - b) for a, b in zip(head, tail)) < 1e-4, "ループの頭と尻が一致しない"

    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    per = len(box.geometry().prims())
    total = len(copy.geometry().prims())
    assert total == per * N, f"箱が {N} 個コピーされていない ({total} / {per})"
    return [
        f"振幅 先頭 {amps[0]:.3f}・最後 {amps[-1]:.3f}(0.42·0.88^i)、"
        f"t={t:g}s の変位 先頭 {offs[0]:.3f}・最後 {offs[-1]:.3f}、遅れ {DELAY}s/個・箱 {N} 個"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
