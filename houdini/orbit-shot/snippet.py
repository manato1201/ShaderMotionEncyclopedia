# 周回ショット(Houdini / Python。カメラのパラメータに式を入れる)
# tx / tz を sin / cos の式にして、カメラを半径 radius の円周上に置く。
#   角度 θ = 360 * ($F - 1) / loop_frames   (Houdini の式の sin / cos は度)
#   tx = radius * sin(θ)、tz = radius * cos(θ)  → sqrt(tx² + tz²) は常に radius
# ry に同じ θ を入れるとカメラは常に対象(原点)を向き、対象が中心に残る。
import math


def setup_orbit_shot(cam, radius=6.0, height=2.2, target_y=1.35, loop_frames=144):
    """cam: Camera ノード。loop_frames: 1周のフレーム数(24fps で6秒なら144)。"""
    angle = f"360 * ($F - 1) / {loop_frames}"
    cam.parm("tx").setExpression(f"{radius} * sin({angle})")
    cam.parm("tz").setExpression(f"{radius} * cos({angle})")
    cam.parm("ty").set(height)
    cam.parm("ry").setExpression(angle)
    # 対象の高さへの見下ろし角(固定)
    cam.parm("rx").set(-math.degrees(math.atan2(height - target_y, radius)))
    return cam
