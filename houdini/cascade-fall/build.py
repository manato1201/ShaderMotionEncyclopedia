# 順に落ちていく列を組んで、遅れの順序と循環を確かめる(hython で実行)。
#   hython houdini/cascade-fall/build.py
# 組むもの: /obj/cascade_0..8(geo、中に box)を間隔 0.62 で並べ、snippet.py の setup_cascade で ty にキーを焼く
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    count, spacing = snippet["COUNT"], snippet["SPACING"]
    base_y, height = 0.21, snippet["FALL_HEIGHT"]

    nodes = []
    for i in range(count):
        geo = hou.node("/obj").createNode("geo", f"cascade_{i}")
        box = geo.createNode("box", "box")
        for parm in ("sizex", "sizey", "sizez"):
            box.parm(parm).set(0.42)  # base_y 0.21 = 高さの半分。既定の 1 では床に沈み、隣とも重なる
        geo.parm("tx").set((i - (count - 1) / 2) * spacing)
        nodes.append(geo)
    snippet["setup_cascade"](nodes, base_y=base_y, fps=24, on=True)

    def tys(frame):
        return [n.parm("ty").evalAtFrame(frame) for n in nodes]

    top = base_y + height
    first = tys(1)        # t = 0: 全員上
    mid = tys(25)         # t = 1.0: 先頭は落ちかけ、最後尾はまだ上
    landed = tys(73)      # t = 3.0: 全員着地(最後の着地は 2.74 秒)
    last = tys(145)       # t = 6.0: 全員上に戻る(頭と尻が一致)
    assert all(abs(v - top) < 1e-6 for v in first), first
    assert all(abs(v - base_y) < 1e-6 for v in landed), landed
    assert all(abs(a - b) < 1e-6 for a, b in zip(first, last)), (first, last)
    # 遅れの順序: t = 1.0 では番号が大きいほど高い(まだ落ちていない)
    assert all(a <= b + 1e-9 for a, b in zip(mid, mid[1:])), mid
    assert mid[0] < top - 0.1 and abs(mid[-1] - top) < 1e-6, mid
    return [
        f"9 個・間隔 {spacing}: frame 1 全員 ty {top:.2f} / frame 25 先頭 {mid[0]:.3f}・"
        f"中央 {mid[count // 2]:.3f}・最後尾 {mid[-1]:.3f} / frame 73 全員着地 ty {base_y:.2f} / "
        f"frame 145 全員 ty {top:.2f}(循環)"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
