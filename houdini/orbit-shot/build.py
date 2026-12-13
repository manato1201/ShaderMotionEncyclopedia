# 周回ショットのカメラを組んで、各フレームで半径が一定かを確かめる(hython で実行)。
#   hython houdini/orbit-shot/build.py
# 組むもの: /obj/orbit_cam(cam)に snippet.py の setup_orbit_shot で式を入れる
import math
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    cam = hou.node("/obj").createNode("cam", "orbit_cam")
    radius, height, loop_frames = 6.0, 2.2, 144
    snippet["setup_orbit_shot"](cam, radius, height, 1.35, loop_frames)

    rows = []
    # frame 1=正面(0°)、37=真横(90°)、73=真後ろ(180°)、109=反対の真横(270°)、145=正面に戻る
    for frame in (1, 37, 73, 109, 145):
        tx = cam.parm("tx").evalAtFrame(frame)
        ty = cam.parm("ty").evalAtFrame(frame)
        tz = cam.parm("tz").evalAtFrame(frame)
        ry = cam.parm("ry").evalAtFrame(frame)
        r = math.hypot(tx, tz)
        rows.append((frame, tx, ty, tz, ry, r))
        assert abs(r - radius) < 1e-4, f"frame {frame}: 半径 {r} が {radius} でない"
        assert abs(ty - height) < 1e-6, f"frame {frame}: 高さ {ty} が {height} でない"

    # 正面 → 真横 → 真後ろ → 正面、と回っていること
    assert abs(rows[0][1]) < 1e-4 and abs(rows[0][3] - radius) < 1e-4, rows[0]
    assert abs(rows[1][1] - radius) < 1e-4 and abs(rows[1][3]) < 1e-4, rows[1]
    assert abs(rows[2][3] + radius) < 1e-4, rows[2]
    assert abs(rows[4][1]) < 1e-4 and abs(rows[4][3] - radius) < 1e-4, rows[4]
    assert abs(rows[1][4] - 90.0) < 1e-4, f"frame 37 の ry {rows[1][4]} が 90 でない"
    return [
        f"frame 1: tx {rows[0][1]:.3f} tz {rows[0][3]:.3f} / frame 37: tx {rows[1][1]:.3f} "
        f"tz {rows[1][3]:.3f} ry {rows[1][4]:.1f}° / frame 145: 正面に戻る・"
        f"半径は 5 フレームとも {radius}、高さ {height}"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
