# ピント送り(Houdini / Python。カメラの Focus Distance にキーを打つ)
# カメラは動かさず、Focus Distance(focus)だけを手前 → 奥へ送る(補間は ease())。ボケの強さは F-Stop(fstop)で決まる。
# レンダラー(Karma など)の被写界深度は、この 2 つのパラメータを読む。
# ボケの大きさ(錯乱円の直径。センサーの上)は薄いレンズの式:  c = (f / N) · f · |z − zf| / (z · (zf − f))
import hou

UNITS = {"mm": 0.001, "m": 1.0, "nm": 1e-9, "in": 0.0254, "ft": 0.3048}


def setup_rack_focus(cam, near, far, frame_from, frame_to, fstop):
    """cam: Camera ノード。near / far: 焦点を置く奥行き(シーンの単位)"""
    focus = cam.parm("focus")
    focus.deleteAllKeyframes()
    for frame, value in ((frame_from, near), (frame_to, far)):
        k = hou.Keyframe()
        k.setFrame(frame)
        k.setValue(value)
        k.setExpression("ease()")   # 加速して減速する(ピントのリングを回す手の動き)
        focus.setKeyframe(k)
    cam.parm("fstop").set(fstop)
    return cam


def coc_fraction(cam, z):
    """奥行き z の点の錯乱円の直径を、画面の横幅に対する割合で返す(今のフレームの focus で)"""
    unit = UNITS[cam.parm("focalunits").evalAsString()]
    f = cam.parm("focal").eval() * unit             # 焦点距離(シーンの単位)
    width = cam.parm("aperture").eval() * unit      # センサーの横幅
    n = cam.parm("fstop").eval()
    zf = cam.parm("focus").eval()
    c = (f / n) * f * abs(z - zf) / (z * (zf - f))
    return c / width
