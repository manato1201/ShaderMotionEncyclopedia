# 中心から広がる時間差の格子を組んで、遅れが距離に比例することと周期で戻ることを確かめる(hython で実行)。
#   hython houdini/radial-stagger/build.py
# 組むもの: /obj/radial_stagger(geo)の中に Grid(9x9)と Attribute Wrangle(snippet.vex)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def heights_at(wrangle, time):
    wrangle.parm("time").set(time)
    wrangle.cook(force=True)
    points = wrangle.geometry().points()
    rows = []
    for p in points:
        pos = p.position()
        rows.append((math.hypot(pos.x(), pos.z()), pos.y(), p.attribValue("delay")))
    return rows


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        snippet = f.read()

    geo = hou.node("/obj").createNode("geo", "radial_stagger")
    grid = geo.createNode("grid", "grid1")
    grid.parmTuple("size").set((4.0, 4.0))
    grid.parm("rows").set(9)
    grid.parm("cols").set(9)

    wrangle = geo.createNode("attribwrangle", "radial_stagger1")
    wrangle.setInput(0, grid)
    wrangle.parm("snippet").set(snippet)
    wrangle.addSpareParmTuple(
        hou.FloatParmTemplate("time", "Time", 1, default_value=(0.0,))
    )

    # 代表コマ t=1.2: 中心が山(0.85)、四隅はまだ床近く。遅れは距離 x 0.45
    rows = heights_at(wrangle, 1.2)
    assert len(rows) == 81, f"点の数が {len(rows)} で 81 でない"
    for dist, _y, delay in rows:
        assert abs(delay - dist * 0.45) < 1e-4, f"距離 {dist} の遅れ {delay} が比例していない"
    center = min(rows, key=lambda r: r[0])
    corner = max(rows, key=lambda r: r[0])
    assert center[0] < 1e-6, f"中心の点がない(最小距離 {center[0]})"
    assert abs(center[1] - 0.85) < 1e-4, f"t=1.2 の中心の高さ {center[1]} が 0.85 でない"
    assert abs(corner[2] - 1.2728) < 1e-3, f"四隅の遅れ {corner[2]} が 1.2728 でない"
    assert corner[1] < 0.02, f"t=1.2 の四隅の高さ {corner[1]} が床近くでない"

    # 周期 2.4 で元に戻る(t=0 と t=2.4 で全点の高さが一致)
    rows0 = heights_at(wrangle, 0.0)
    rows_loop = heights_at(wrangle, 2.4)
    for (_, y0, _), (_, y1, _) in zip(rows0, rows_loop):
        assert abs(y0 - y1) < 1e-4, f"周期で戻らない: {y0} vs {y1}"
    center0 = min(rows0, key=lambda r: r[0])
    assert abs(center0[1]) < 1e-4, f"t=0 の中心の高さ {center0[1]} が 0 でない"

    return [
        f"81 点・遅れは距離 x 0.45(四隅 {corner[2]:.4f}s)・"
        f"t=1.2 で中心 {center[1]:.2f} / 四隅 {corner[1]:.4f}・周期 2.4s で元に戻る"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
