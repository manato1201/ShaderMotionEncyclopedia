# 大きさの波(中心から膨らむ)のノードを組んで cook し、遅れの幅と進み具合の変化を確かめる(hython で実行)。
#   hython houdini/scale-wave-grid/build.py
# 組むもの: /obj/scale_wave_grid(geo)の中に grid(9 × 7 点)→ attribwrangle(Points・snippet.vex)
#           sphere → copytopoints(各点へコピー)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
COLS, ROWS, SPACING = 9, 7, 0.42
LOOP, START, SPREAD, DURATION, RESET = 6.0, 0.4, 2.2, 1.2, 4.7


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)
    geo = hou.node("/obj").createNode("geo", "scale_wave_grid")
    grid = geo.createNode("grid")
    grid.parm("type").set("points")
    grid.parmTuple("size").set(((COLS - 1) * SPACING, (ROWS - 1) * SPACING))
    grid.parm("rows").set(ROWS)
    grid.parm("cols").set(COLS)
    w = geo.createNode("attribwrangle", "array_motion")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for name, label, v in (("loop", "Loop", LOOP), ("start", "Start", START),
                           ("spread", "Spread", SPREAD), ("duration", "Duration", DURATION),
                           ("reset", "Reset", RESET), ("cols", "Cols", float(COLS)),
                           ("rows", "Rows", float(ROWS)), ("spacing", "Spacing", SPACING)):
        add_float(w, name, label, v)
    shape = geo.createNode("sphere")
    shape.parm("type").set("polymesh")
    shape.parm("radx").set(0.16)
    shape.parm("rady").set(0.16)
    shape.parm("radz").set(0.16)
    copy = geo.createNode("copytopoints")
    copy.setInput(0, shape)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    def sample(seconds):
        hou.setTime(seconds)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        pts = w.geometry().points()
        return ([p.attribValue("delay") for p in pts],
                [p.attribValue("amount") for p in pts])

    delays, early = sample(0.2)
    assert len(delays) == COLS * ROWS, len(delays)
    assert min(delays) < 0.01, f"遅れ 0 の点がない {min(delays)}"
    assert max(delays) > SPREAD * 0.8, f"遅れの幅が小さい {max(delays)}"
    _, mid = sample(2.1)
    assert max(mid) > 0.35, f"代表コマで動いている点がない {max(mid)}"
    assert max(mid) > max(early), "時間が進んでも amount が変わらない"
    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    per = len(shape.geometry().prims())
    total = len(copy.geometry().prims())
    assert total == per * COLS * ROWS, f"コピー個数が合わない ({total} / {per})"
    return [
        f"遅れ {min(delays):.2f}〜{max(delays):.2f}s・2.1s の amount 最大 {max(mid):.2f}"
        f"・{COLS * ROWS} 個コピー"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
