# きめの勾配(Houdini / Python。カメラのパラメータにキーを打つ)
# 目の高さ 1.7 に固定したカメラを Z 7 → 3 → 7 と往復させる。1.0m 升目の市松の床を
# 奥(-Z)へ敷いておくと、遠い升目ほど画面上で細かく詰まって見える。
import hou


def setup_texture_gradient(cam, fps=24):
    """cam: Camera ノード。カメラは +Z 側から -Z を向く(既定の向き)。
    6 秒ループ: 3 秒かけて Z 7 → 3 へ進み、3 秒かけて戻る(補間は ease())。"""
    cam.parm("tx").set(0.0)
    cam.parm("ty").set(1.7)    # 目の高さ
    cam.parm("rx").set(-2.4)   # わずかに下を向けて床の奥まで入れる
    tz = cam.parm("tz")
    tz.deleteAllKeyframes()
    frames = (1, 1 + 3 * fps, 1 + 6 * fps)   # frame 1・73・145(24fps)
    for frame, value in zip(frames, (7.0, 3.0, 7.0)):
        key = hou.Keyframe()
        key.setFrame(frame)
        key.setValue(value)
        key.setExpression("ease()")   # 加速して減速する
        tz.setKeyframe(key)
    return cam
