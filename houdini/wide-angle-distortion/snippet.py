# 広角の歪み(端が伸び、奥が遠ざかる)(Houdini / Python。カメラと見る点にキーを打ち、Look At でつなぐ)
# カメラの位置と見る点の Null に同じ 2 つのフレームでキーを打つ(補間は ease())。
# 焦点距離 focal もキーで変える(変えない項目では始まりと終わりが同じ値)。
import hou


def _key(parm, frame_from, value_from, frame_to, value_to):
    parm.deleteAllKeyframes()
    if value_from == value_to:
        parm.set(value_from)
        return
    for frame, value in ((frame_from, value_from), (frame_to, value_to)):
        k = hou.Keyframe()
        k.setFrame(frame)
        k.setValue(value)
        k.setExpression("ease()")   # 加速して減速する
        parm.setKeyframe(k)


def setup_wide_angle_distortion(cam, look, cam_from, cam_to, look_from, look_to, focal_from, focal_to, frame_from, frame_to):
    """cam: Camera ノード。look: 見る点の Null。*_from / *_to は (x, y, z)"""
    for node_, a, b in ((cam, cam_from, cam_to), (look, look_from, look_to)):
        for axis, va, vb in zip("xyz", a, b):
            _key(node_.parm("t" + axis), frame_from, va, frame_to, vb)
    _key(cam.parm("focal"), frame_from, focal_from, frame_to, focal_to)
    cam.parm("lookatpath").set(cam.relativePathTo(look))
    return cam
