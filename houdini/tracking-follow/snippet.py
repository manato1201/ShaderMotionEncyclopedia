# 並走して追う(Houdini / Python。対象とカメラのパラメータに同じ式を入れる)
# 対象の tx とカメラの tx にまったく同じ式を入れると、相対位置が一定に保たれて
# 対象は画面の同じ場所に留まり、背景と手前の物だけが流れる。
# Houdini の式の sin() は度で受けるので、1 周期を 360 度として書く。


def setup_tracking_follow(subject, cam, amplitude=3.2, period=6.0,
                          camera_height=1.8, camera_z=6.5):
    """subject: 対象のノード(tx を持つ)。cam: Camera ノード。
    対象は z 0 の面を x -amplitude..amplitude で往復し、カメラが同じ x で並走する。"""
    expr = f"{amplitude} * sin(360 * ($F - 1) / ({period} * $FPS))"
    subject.parm("tx").setExpression(expr)
    cam.parm("tx").setExpression(expr)   # 対象とまったく同じ式 = 並走
    cam.parm("ty").set(camera_height)
    cam.parm("tz").set(camera_z)
    return cam
