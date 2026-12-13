# パンとチルトのカメラを組んで、位置が固定のまま rx / ry だけが振れるかを確かめる(hython で実行)。
#   hython houdini/pan-tilt/build.py
# 組むもの: /obj/pan_tilt_cam(cam)に snippet.py の setup_pan_tilt でキーを入れる
import math
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    cam = hou.node("/obj").createNode("cam", "pan_tilt_cam")
    snippet["setup_pan_tilt"](cam)

    # カメラ位置は全フレームで (0, 1.7, 7) のまま
    for frame in (1, 37, 73, 109, 145):
        pos = tuple(cam.parm(name).evalAtFrame(frame) for name in ("tx", "ty", "tz"))
        assert all(
            abs(a - b) < 1e-4 for a, b in zip(pos, (0.0, 1.7, 7.0))
        ), f"frame {frame}: カメラ位置 {pos} が固定でない"

    # 中心 (0, 1.2, -2) へのチルトが基準になる
    base_rx = math.degrees(math.atan2(1.2 - 1.7, 9.0))
    # frame 1(t=0): パン 0°、チルト -12°(位相 -90°)
    assert abs(cam.parm("ry").evalAtFrame(1)) < 1e-4, cam.parm("ry").evalAtFrame(1)
    assert abs(cam.parm("rx").evalAtFrame(1) - (base_rx - 12.0)) < 1e-4
    # frame 37(t=1.5s): パン右いっぱい +28° なので ry は -28、チルトは 0°
    assert abs(cam.parm("ry").evalAtFrame(37) + 28.0) < 1e-4
    assert abs(cam.parm("rx").evalAtFrame(37) - base_rx) < 1e-4
    # frame 73(t=3s): パン 0°、チルト +12°
    assert abs(cam.parm("ry").evalAtFrame(73)) < 1e-4
    assert abs(cam.parm("rx").evalAtFrame(73) - (base_rx + 12.0)) < 1e-4
    # frame 109(t=4.5s): パン左いっぱい -28° なので ry は +28
    assert abs(cam.parm("ry").evalAtFrame(109) - 28.0) < 1e-4
    # frame 145(t=6s): ループが閉じて frame 1 と同じ角度に戻る
    assert abs(cam.parm("ry").evalAtFrame(145) - cam.parm("ry").evalAtFrame(1)) < 1e-4
    assert abs(cam.parm("rx").evalAtFrame(145) - cam.parm("rx").evalAtFrame(1)) < 1e-4

    return [
        f"カメラ位置は (0, 1.7, 7) 固定・frame 37: ry {cam.parm('ry').evalAtFrame(37):.1f}°"
        f"(パン +28°) / frame 73: rx {cam.parm('rx').evalAtFrame(73):.1f}°"
        f"(基準 {base_rx:.1f}° + チルト 12°)・frame 145 でループが閉じる"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
