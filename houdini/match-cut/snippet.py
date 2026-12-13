# マッチカット(Houdini / Python。輪の回転キーと背景の切り替え)
# 回転は切り替えのフレームをまたいで止まらないよう、等速のキーを打つ。
import hou


def setup_match_cut(ring, frame_from, frame_to, spin_deg_per_sec=60.0, fps=24.0):
    """ring: 輪の Null。rz に等速の回転キーを打つ。背景の切り替えは呼び出し側で行う。"""
    rz = ring.parm("rz")
    rz.deleteAllKeyframes()
    seconds = (frame_to - frame_from) / fps
    for frame, value in ((frame_from, 0.0), (frame_to, spin_deg_per_sec * seconds)):
        key = hou.Keyframe()
        key.setFrame(frame)
        key.setValue(value)
        key.setExpression("linear()")  # 等速。既定の補間だと両端で遅くなる
        rz.setKeyframe(key)
    return ring
