# カードの裏返し(Houdini / Python。カードの Null の ry にキーを打つ)
import hou
def _key(parm, frame, value):
    key = hou.Keyframe()
    key.setFrame(frame)
    key.setValue(value)
    key.setExpression("ease()")
    parm.setKeyframe(key)
def setup_flip_card(card, frames):
    """card: カードの Null。frames: (開始, 裏, 2回目の開始, 表に戻る) のフレーム。
    裏で止まる区間を挟む(キーが3つだけだと止まらずに回り続ける)。"""
    ry = card.parm("ry")
    ry.deleteAllKeyframes()
    for frame, value in zip(frames, (0.0, 180.0, 180.0, 360.0)):
        _key(ry, frame, value)
    return card
