# 螺旋に寄る(スパイラルイン)(Houdini / Python。カメラのパラメータに式を入れる)
# 位置は時間 $T の式で決める(HScript の sin/cos は度)。見る点の Null を Look At に指定する。
import hou

# ease() はキー区間用なので、smoothstep 相当の式を直接書く(u=clamp($T/4,0,1) として u*u*(3-2*u))
_E = 'pow(clamp($T/4,0,1),2)*(3-2*clamp($T/4,0,1))'
CAM_EXPR = {'tx': f'(6-3.5*{_E})*sin(-140+270*{_E})', 'ty': f'3-1.65*{_E}', 'tz': f'(6-3.5*{_E})*cos(-140+270*{_E})'}
LOOK_EXPR = None
LOOK_POS = (0, 1.1, 0)
FOCAL = 35.0


def setup_spiral_in_shot(cam, look):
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
