# ドリーズーム(Houdini / Python。カメラのパラメータにキーと式を入れる)
# 焦点距離 focal にキーを打ち、Z の位置 tz を「被写体の幅 W がちょうど収まる距離」の式にする。
#   水平の画角: tan(画角 / 2) = (aperture / 2) / focal
#   幅 W が収まる距離: d = W * focal / aperture   (focal と aperture は同じ単位なので比だけが効く)
import hou


def setup_dolly_zoom(cam, subject_z, width, focal_from, focal_to, frame_from, frame_to):
    """cam: Camera ノード。subject_z: 被写体の Z。カメラは被写体の +Z 側から -Z を向く(既定の向き)。"""
    focal = cam.parm("focal")
    focal.deleteAllKeyframes()
    for frame, value in ((frame_from, focal_from), (frame_to, focal_to)):
        key = hou.Keyframe()
        key.setFrame(frame)
        key.setValue(value)
        key.setExpression("ease()")   # 加速して減速する
        focal.setKeyframe(key)
    # 距離は焦点距離から決まる。式にしておけば focal のキーを変えても幅は保たれる
    cam.parm("tz").setExpression(f'{subject_z} + ch("focal") * {width} / ch("aperture")')
    return cam
