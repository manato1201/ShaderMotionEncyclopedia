# 立方体の回転転換(Houdini / Python。立方体の Null の ry にキーを打つ)
import hou
def _key(parm, frame, value):
    key = hou.Keyframe()
    key.setFrame(frame)
    key.setValue(value)
    key.setExpression("ease()")
    parm.setKeyframe(key)
def setup_cube_rotate(cube, frames):
    """cube: 立方体の Null。frames: (開始, 90度, 2回目の開始, 180度) のフレーム。
    90度で止まる区間を挟む(キーが3つだけだと止まらずに回り続ける)。"""
    ry = cube.parm("ry")
    ry.deleteAllKeyframes()
    for frame, value in zip(frames, (0.0, -90.0, -90.0, -180.0)):
        _key(ry, frame, value)
    return cube
