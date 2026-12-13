# ズームとドリーの違い(Houdini / Python。2 台のカメラにキーと固定値を入れる)
# 被写体の倍率 m を共通の物差しにする。
#   ズーム: 距離 tz は固定のまま Focal Length(focal)を m 倍にする
#   ドリー: focal は固定のまま tz を被写体へ m 分の 1 まで近づける
# 水平の画角: tan(画角 / 2) = (aperture / 2) / focal なので、
# 被写体の位置で見える幅は 2 * 距離 * aperture / (2 * focal) = 距離 * aperture / focal。
# どちらも被写体の見える幅は 1 / m になるが、手前と奥の幅の比はドリーだけが変わる。
import hou


def _key(parm, frame, value):
    key = hou.Keyframe()
    key.setFrame(frame)
    key.setValue(value)
    key.setExpression("ease()")   # 加速して減速する
    parm.setKeyframe(key)


def setup_zoom(cam, subject_z, distance, focal_from, magnification, frame_from, frame_to):
    """ズーム用カメラ。tz を固定し、focal を magnification 倍へ増やす(画角が狭まる)。"""
    cam.parm("tz").set(subject_z + distance)
    focal = cam.parm("focal")
    focal.deleteAllKeyframes()
    _key(focal, frame_from, focal_from)
    _key(focal, frame_to, focal_from * magnification)
    return cam


def setup_dolly(cam, subject_z, distance, focal, magnification, frame_from, frame_to):
    """ドリー用カメラ。focal を固定し、tz を被写体から distance / magnification まで近づける。"""
    cam.parm("focal").set(focal)
    tz = cam.parm("tz")
    tz.deleteAllKeyframes()
    _key(tz, frame_from, subject_z + distance)
    _key(tz, frame_to, subject_z + distance / magnification)
    return cam
