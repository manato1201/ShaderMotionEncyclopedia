# 押し出しの場面転換(Houdini / Python。2場面の Null に同じイージングのキーを打つ)
# A は 0 から -幅、B は 幅から 0。2つの tx の差は常に場面の幅で、境目に隙間ができない。
import hou


def _key(parm, frame, value):
    key = hou.Keyframe()
    key.setFrame(frame)
    key.setValue(value)
    key.setExpression("ease()")
    parm.setKeyframe(key)


def setup_slide_push(scene_a, scene_b, width, frame_from, frame_to):
    """scene_a / scene_b: 場面の Null。frame_from から frame_to で押し出す。"""
    tx_a = scene_a.parm("tx")
    tx_b = scene_b.parm("tx")
    tx_a.deleteAllKeyframes()
    tx_b.deleteAllKeyframes()
    _key(tx_a, frame_from, 0.0)
    _key(tx_a, frame_to, -width)
    _key(tx_b, frame_from, width)
    _key(tx_b, frame_to, 0.0)
    return scene_a, scene_b
