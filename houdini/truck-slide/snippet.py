# 横移動(トラック)(Houdini / Python。カメラのパラメータに式を入れる)
# 向き(回転)は固定したまま、Translate X(tx)だけを cos で往復させる。
# 見る点はカメラの前方に固定された点として一緒に移るので、視線の方向は変わらない。
# Houdini の式の cos は角度(度)で受ける。1 周 = 360 と書く。


def setup_truck(cam, amplitude, frame_from, frame_to, base_y, base_z):
    """cam: Camera ノード。frame_from から frame_to までで 1 往復する。
    tx は -amplitude → +amplitude → -amplitude。ty・tz は base_y・base_z に固定し、回転は 0。"""
    span = frame_to - frame_from
    cam.parm("tx").setExpression(
        f"-{amplitude}*cos(($F-{frame_from})/{span}*360)"
    )
    cam.parm("ty").set(base_y)
    cam.parm("tz").set(base_z)
    for parm in ("rx", "ry", "rz"):
        cam.parm(parm).set(0.0)
    return cam
