# 傾けた画面(ダッチアングル)(Houdini / Python。カメラの rz にキーを打つ)
# カメラの位置と見る点は固定し、Rotate Z(rz)だけを sin で ±18° 往復させる。
# rz の正は画面の上が左へ倒れる向きで、Three.js 版のロール角の正(上が右へ倒れる)と
# 逆なので、キーの値には -18° × sin(2πt / 6) と負号を付けて傾きの向きをそろえる。
# 位置も中心も変わらないのに、水平線だけが画面の中で傾く。
import math

import hou


def setup_dutch_angle(
    cam,
    position=(0.0, 1.8, 7.0),
    target=(0.0, 1.2, 0.0),
    max_roll_deg=18.0,
    loop_seconds=6.0,
    fps=24,
    frame_from=1,
):
    """cam: Camera ノード。position から target を向いたまま、rz だけを傾ける。"""
    cam.parm("tx").set(position[0])
    cam.parm("ty").set(position[1])
    cam.parm("tz").set(position[2])
    # 見る点へ向く上下の傾き。カメラは既定で -Z を向くので、下を向く分だけ rx を負にする
    pitch = math.degrees(
        math.atan2(target[1] - position[1], position[2] - target[2])
    )
    cam.parm("rx").set(pitch)
    cam.parm("ry").set(0.0)

    rz = cam.parm("rz")
    rz.deleteAllKeyframes()
    total_frames = int(round(loop_seconds * fps))
    for offset in range(0, total_frames + 1, 6):
        t = offset / fps
        key = hou.Keyframe()
        key.setFrame(frame_from + offset)
        key.setValue(-max_roll_deg * math.sin(2 * math.pi * t / loop_seconds))
        rz.setKeyframe(key)
    return cam
