# パンとチルト(Houdini / Python。カメラの回転パラメータにキーを打つ)
# カメラの位置は固定し、Rotate Y(ry)にパン、Rotate X(rx)にチルトのキーを打つ。
#   パン:   ry = 中心への ry - 28° * sin(位相)   (右へ振るほど ry は負)
#   チルト: rx = 中心への rx + 12° * sin(位相 - 90°)   (上へ振るほど rx は正)
# 視点が移動しないので、手前の物と奥の物の重なりがずれる視差は生まれない。
import math

import hou


def setup_pan_tilt(
    cam,
    position=(0.0, 1.7, 7.0),
    center=(0.0, 1.2, -2.0),
    pan_deg=28.0,
    tilt_deg=12.0,
    frame_from=1,
    fps=24,
    loop_sec=6,
):
    """cam: Camera ノード。position に固定し、center を中心に見る向きだけを振る。"""
    for name, value in zip(("tx", "ty", "tz"), position):
        parm = cam.parm(name)
        parm.deleteAllKeyframes()
        parm.set(value)

    dx = center[0] - position[0]
    dy = center[1] - position[1]
    dz = center[2] - position[2]
    # 中心を見るための回転。カメラの既定の向きは -Z
    base_rx = math.degrees(math.atan2(dy, math.hypot(dx, dz)))
    base_ry = -math.degrees(math.atan2(dx, -dz))

    rx = cam.parm("rx")
    ry = cam.parm("ry")
    rx.deleteAllKeyframes()
    ry.deleteAllKeyframes()

    # 0.5 秒ごとにキーを打ち、ループの終わり(始まりと同じ角度)まで閉じる
    step = fps // 2
    total = fps * loop_sec
    for offset in range(0, total + 1, step):
        frame = frame_from + offset
        phase = 2.0 * math.pi * offset / total
        for parm, value in (
            (ry, base_ry - pan_deg * math.sin(phase)),
            (rx, base_rx + tilt_deg * math.sin(phase - math.pi / 2.0)),
        ):
            key = hou.Keyframe()
            key.setFrame(frame)
            key.setValue(value)
            parm.setKeyframe(key)
    return cam
