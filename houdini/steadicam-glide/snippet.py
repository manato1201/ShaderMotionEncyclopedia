# ステディカムの滑走(揺れを消して歩く)(Houdini / Python。カメラのパラメータに式を入れる)
# 位置は時間 $T の式で決める(HScript の sin/cos は度)。見る点の Null を Look At に指定する。
import hou

CAM_EXPR = {'tx': '3.6*sin($T*36)', 'ty': '1.55', 'tz': '3.6*cos($T*36)'}
LOOK_EXPR = None
LOOK_POS = (0, 1.1, 0)
FOCAL = 35.0


def setup_steadicam_glide(cam, look):
    """cam: Camera ノード。look: 見る点の Null"""
    for name, expr in CAM_EXPR.items():
        parm = cam.parm(name)
        parm.deleteAllKeyframes()
        parm.setExpression(expr)
    if LOOK_EXPR:
        for name, expr in LOOK_EXPR.items():
            parm = look.parm(name)
            parm.deleteAllKeyframes()
            parm.setExpression(expr)
    elif LOOK_POS:
        for axis, value in zip("xyz", LOOK_POS):
            look.parm("t" + axis).set(value)
    cam.parm("focal").set(FOCAL)
    cam.parm("lookatpath").set(cam.relativePathTo(look))
    return cam
