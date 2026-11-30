# 手持ちの揺れ(Houdini / Python。カメラの移動・回転のパラメータに式を入れる)
# 周期的な値ノイズの fBm を hou.session に足し、tx/ty/tz と rx/ry/rz を「三脚の値 + 小さな揺れ」の Python 式にする。
# 格子を周期 P = loop × freq で折り返すので、loop 秒で揺れが一周してつながる。乱数は固定シード。
import hou

SESSION_SOURCE = '''
import math

def _hash(i, seed):
    h = (i * 374761393 + seed * 668265263) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((h ^ (h >> 16)) & 0xFFFFFFFF) / 4294967296.0

def _loop_noise(x, period, seed):
    i = math.floor(x)
    f = x - i
    u = f * f * (3 - 2 * f)
    a = _hash(int(i) % period, seed)
    b = _hash(int(i + 1) % period, seed)
    return (a + (b - a) * u) * 2 - 1

def handheld_fbm(t, loop, freq, seed):
    """-1..1 付近。freq * loop は整数にする"""
    x = t * freq
    period = int(round(loop * freq))
    v, a, f, n = 0.0, 0.5, 1, 0.0
    for o in range(3):
        v += a * _loop_noise(x * f, period * f, seed + o * 31)
        n += a
        a *= 0.5
        f *= 2
    return v / n
'''

AXES = ("tx", "ty", "tz", "rx", "ry", "rz")


def setup_handheld(cam, loop, freq, seed, pos_amp, rot_amp):
    """cam: Camera ノード。今の tx..rz を三脚の値として、揺れの式を入れる。
    pos_amp: 位置の揺れ (m) の 3 つ組、rot_amp: rx(上下)・ry(左右)・rz(傾き)の揺れ (度) の 3 つ組"""
    hou.appendSessionModuleSource(SESSION_SOURCE)
    amps = tuple(pos_amp) + tuple(rot_amp)
    for k, (name, amp) in enumerate(zip(AXES, amps)):
        parm = cam.parm(name)
        base = parm.eval()
        parm.deleteAllKeyframes()
        parm.setExpression(
            f"{base!r} + {amp!r} * hou.session.handheld_fbm(hou.time(), {loop!r}, {freq!r}, {seed + k * 101})",
            language=hou.exprLanguage.Python,
        )
    return cam
