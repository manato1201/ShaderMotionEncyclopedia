# クレーンで見せる(Houdini / Python。カメラと見る点にキーを打ち、Look At でつなぐ)
# カメラの高さ(ty)と奥行き(tz)、見る点の Null の ty・tz に、同じ 2 つのフレームでキーを打つ(補間は ease())。
# カメラの Look At(lookatpath)を Null にすると、向きは毎フレーム自動で見る点を向く(俯角が自然に増える)。
import hou


def key(parm, frame_from, value_from, frame_to, value_to):
    parm.deleteAllKeyframes()
    for frame, value in ((frame_from, value_from), (frame_to, value_to)):
        k = hou.Keyframe()
        k.setFrame(frame)
        k.setValue(value)
        k.setExpression("ease()")   # 加速して減速する
        parm.setKeyframe(k)


def setup_crane(cam, look, cam_from, cam_to, look_from, look_to, frame_from, frame_to):
    """cam: Camera ノード。look: 見る点の Null。*_from / *_to は (x, y, z)"""
    for node, a, b in ((cam, cam_from, cam_to), (look, look_from, look_to)):
        for i, axis in enumerate("xyz"):
            if a[i] == b[i]:
                node.parm("t" + axis).set(a[i])
            else:
                key(node.parm("t" + axis), frame_from, a[i], frame_to, b[i])
    cam.parm("lookatpath").set(cam.relativePathTo(look))
    return cam
