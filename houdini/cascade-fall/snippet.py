# 順に落ちていく(Houdini / Python。列の Geo ノードの Translate Y にキーを焼く)
# 開始時刻 = 0.6 + 番号 × 0.18 秒。落下は ease-in quad で 0.7 秒、高さ 1.6。
# 3.8 + 番号 × 0.12 秒から 0.8 秒かけて戻り、6 秒で全員が上の位置に戻る(頭と尻が一致)。
# 式を 2 フレームごとにキーとして焼き、区間は linear() でつなぐ(ease() だとキーごとに速度が 0 になり、落下の加速が途切れる)。
import hou

COUNT = 9
SPACING = 0.62
FALL_HEIGHT = 1.6
START, STEP, FALL_DUR = 0.6, 0.18, 0.7
RISE_START, RISE_STEP, RISE_DUR = 3.8, 0.12, 0.8
LOOP = 6.0


def _clamp01(x):
    return min(1.0, max(0.0, x))


def cascade_y(index, t, on=True):
    """番号 index の物の、着地位置から測った高さ(上では FALL_HEIGHT、着地で 0)。"""
    x = t % LOOP
    fall_u = _clamp01((x - START - (index * STEP if on else 0.0)) / FALL_DUR)
    rise_u = _clamp01((x - RISE_START - (index * RISE_STEP if on else 0.0)) / RISE_DUR)
    fall = fall_u * fall_u
    rise = 4 * rise_u ** 3 if rise_u < 0.5 else 1 - (-2 * rise_u + 2) ** 3 / 2
    return FALL_HEIGHT * (1 - fall * (1 - rise))


def setup_cascade(nodes, base_y=0.21, fps=24, on=True):
    """nodes: 列の順に並べた Geo ノードのリスト。ty に落下と戻りのキーを焼く。
    base_y は着地時の ty(箱の中心が原点なら、箱の高さの半分)。"""
    last_frame = int(round(LOOP * fps)) + 1
    for i, node in enumerate(nodes):
        ty = node.parm("ty")
        ty.deleteAllKeyframes()
        frames = list(range(1, last_frame + 1, 2))
        if frames[-1] != last_frame:
            frames.append(last_frame)
        for frame in frames:
            key = hou.Keyframe()
            key.setFrame(frame)
            key.setValue(base_y + cascade_y(i, (frame - 1) / fps, on))
            key.setExpression("linear()")
            ty.setKeyframe(key)
    return nodes
