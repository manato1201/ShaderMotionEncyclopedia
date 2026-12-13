# バレルロール(視線の軸で一回転)(Houdini / Python。カメラの rz にキーを打つ)
# 位置と向きは固定し、視線の軸のまわりの回転 rz だけを 0 → -360 と回す。
# Look At を使うと向きが上書きされるので、ここでは使わない。
import hou


def setup_barrel_roll_shot(cam, frame_from, frame_to):
    """cam: Camera ノード。位置は呼び出し側で置いておく"""
    rz = cam.parm("rz")
    rz.deleteAllKeyframes()
    for frame, value in ((frame_from, 0.0), (frame_to, -360.0)):
        k = hou.Keyframe()
        k.setFrame(frame)
        k.setValue(value)
        k.setExpression("ease()")   # 加速して減速する
        rz.setKeyframe(k)
    return cam
