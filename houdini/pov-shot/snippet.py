# 一人称視点(POV)(Houdini / Python。カメラのパラメータに式を入れる)
# 位置は時間 $T の式で決める(HScript の sin/cos は度)。見る点の Null を Look At に指定する。
import hou

CAM_EXPR = {'tx': '3.4*sin($T*36)', 'ty': '1.62', 'tz': '3.4*cos($T*36)'}
LOOK_EXPR = {'tx': '3.4*sin($T*36+31.5)', 'ty': '1.35', 'tz': '3.4*cos($T*36+31.5)'}
LOOK_POS = None
FOCAL = 30.0


def setup_pov_shot(cam, look):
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
