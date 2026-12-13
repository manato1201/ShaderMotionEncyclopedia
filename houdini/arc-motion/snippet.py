# 弧を描く動き(Houdini / Python。対象の tx・ty・rz にキーを打つ)
# 弦 A(-1.6, 1.0) から B(1.6, 1.0) の間を、高さ 0.9 の円弧の上で往復する。
#   半径 R = (1.6² + 0.9²) / (2·0.9) = 1.87、中心角の半分 θ = asin(1.6 / R) = 58.7°
#   進み具合 u の位置: x = R·sinφ、y = (1.0 + 0.9 - R) + R·cosφ(φ は -θ..θ)
# 6 秒ループは止まる 0.6s → 進む 2.4s → 止まる 0.6s → 戻る 2.4s。
# rz には接線の向き(往路は -φ、復路は 180°-φ)を入れ、頭が進む方向を向く。
import math

HALF_SPAN = 1.6
BASE_Y = 1.0
ARC_HEIGHT = 0.9
LOOP_SECONDS = 6.0


def arc_radius():
    return (HALF_SPAN ** 2 + ARC_HEIGHT ** 2) / (2 * ARC_HEIGHT)


def arc_point(u):
    """進み具合 u(0..1)の位置 (x, y)。u=0.5 で頂点 (0, 1.9)。"""
    r = arc_radius()
    theta = math.asin(HALF_SPAN / r)
    phi = -theta + 2 * theta * u
    return r * math.sin(phi), (BASE_Y + ARC_HEIGHT - r) + r * math.cos(phi)


def arc_progress(t):
    """時刻 t(秒)の進み具合 u と向き dir(往路 +1・復路 -1)。"""
    def s(a, b, x):
        v = min(1.0, max(0.0, (x - a) / (b - a)))
        return v * v * (3 - 2 * v)

    x = t % LOOP_SECONDS
    if x < 3.6:
        return s(0.6, 3.0, x), 1
    return 1 - s(3.6, 6.0, x), -1


def setup_arc_motion(node, fps=24, frame_from=1):
    """node: tx・ty・rz を持つ対象ノード。6 フレームごとにキーを打つ。"""
    r = arc_radius()
    theta = math.asin(HALF_SPAN / r)
    total_frames = int(round(LOOP_SECONDS * fps))
    for name in ("tx", "ty", "rz"):
        node.parm(name).deleteAllKeyframes()
    for offset in range(0, total_frames + 1, 6):
        t = offset / fps
        u, direction = arc_progress(t)
        x, y = arc_point(u)
        phi = -theta + 2 * theta * u
        # 接線の向き。復路は反対を向くので 180° 足す
        rz = -math.degrees(phi) if direction > 0 else 180.0 - math.degrees(phi)
        for name, value in (("tx", x), ("ty", y), ("rz", rz)):
            key = _keyframe(frame_from + offset, value)
            node.parm(name).setKeyframe(key)
    return node


def _keyframe(frame, value):
    import hou

    key = hou.Keyframe()
    key.setFrame(frame)
    key.setValue(value)
    return key
