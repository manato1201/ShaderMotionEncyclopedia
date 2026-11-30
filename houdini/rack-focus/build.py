# ピント送りのカメラを組み、Focus Distance が ease() で送られること・手前と奥のボケの大きさが入れ替わることを確かめる(hython で実行)。
#   hython houdini/rack-focus/build.py
# 組むもの: /obj/rack_cam(cam)。snippet.py の setup_rack_focus で focus にキー、fstop を設定
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
NEAR, FAR, FSTOP = 2.57, 7.35, 2.0


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    cam = hou.node("/obj").createNode("cam", "rack_cam")
    assert cam.parm("focus") is not None and cam.parm("fstop") is not None, "focus / fstop のパラメータがない"
    snippet["setup_rack_focus"](cam, NEAR, FAR, 1, 37, FSTOP)
    coc = snippet["coc_fraction"]
    resx = cam.parm("resx").eval()

    rows = []
    for frame in (1, 10, 19, 28, 37):
        hou.setFrame(frame)
        zf = cam.parm("focus").eval()
        rows.append((frame, zf, coc(cam, NEAR) * resx, coc(cam, FAR) * resx))
    focus = [r[1] for r in rows]
    assert abs(focus[0] - NEAR) < 1e-6 and abs(focus[-1] - FAR) < 1e-6, focus
    assert all(a < b for a, b in zip(focus, focus[1:])), f"焦点が単調に奥へ進んでいない {focus}"
    linear_10 = NEAR + (FAR - NEAR) * (10 - 1) / (37 - 1)
    assert focus[1] < linear_10 - 0.1, f"frame 10 の焦点 {focus[1]} が直線補間 {linear_10} より手前でない(ease になっていない)"
    first, last = rows[0], rows[-1]
    assert first[2] < 1e-9 and last[3] < 1e-9, "焦点の位置の物がぼけている"
    assert first[3] > 1.0 and last[2] > 1.0, "焦点から外れた物のボケが 1 画素より小さい"
    # 錯乱円は 1/距離 の差にほぼ比例する(f ≪ zf)。焦点と物を入れ替えても |1/zf − 1/z| は同じなので、ボケもほぼ同じ大きさ
    assert abs(last[2] / first[3] - 1) < 0.03, f"入れ替えたときのボケの大きさが 1/距離 の差の通りでない {last[2]} {first[3]}"
    return [
        f"focus {first[1]:.2f} → {last[1]:.2f}(ease)・F{FSTOP:g}・"
        f"ボケの直径(横 {resx}px)frame 1: 球 {first[2]:.1f}px マネキン {first[3]:.1f}px / "
        f"frame 37: 球 {last[2]:.1f}px マネキン {last[3]:.1f}px"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
