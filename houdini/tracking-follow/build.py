# 並走して追うの対象とカメラを組み、各フレームで tx が一致するかを確かめる(hython で実行)。
#   hython houdini/tracking-follow/build.py
# 組むもの: /obj/tracking_subject(geo)と /obj/tracking_cam(cam)に
# snippet.py の setup_tracking_follow で同じ式を入れる
import math
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    subject = hou.node("/obj").createNode("geo", "tracking_subject")
    cam = hou.node("/obj").createNode("cam", "tracking_cam")
    amplitude, period = 3.2, 6.0
    snippet["setup_tracking_follow"](subject, cam, amplitude, period, 1.8, 6.5)
    subject.cook()
    cam.cook()

    fps = hou.fps()
    rows = []
    # 周期の 0・1/4・1/2・3/4・1 の位置で確かめる(frame 1 が t 0)
    for frac in (0.0, 0.25, 0.5, 0.75, 1.0):
        frame = 1 + round(frac * period * fps)
        subject_x = subject.parm("tx").evalAtFrame(frame)
        camera_x = cam.parm("tx").evalAtFrame(frame)
        expected = amplitude * math.sin(2 * math.pi * frac)
        rows.append((frame, subject_x, camera_x))
        assert abs(subject_x - camera_x) < 1e-6, \
            f"frame {frame}: 対象x {subject_x} とカメラx {camera_x} が一致しない"
        assert abs(subject_x - expected) < 1e-4, \
            f"frame {frame}: 対象x {subject_x} が期待値 {expected} でない"
        assert abs(subject_x) <= amplitude + 1e-6, \
            f"frame {frame}: 対象x {subject_x} が振幅 {amplitude} を超えている"

    assert abs(cam.parm("ty").eval() - 1.8) < 1e-6, cam.parm("ty").eval()
    assert abs(cam.parm("tz").eval() - 6.5) < 1e-6, cam.parm("tz").eval()
    peak = rows[1]
    return [
        f"fps {fps:g}・frame {peak[0]}: 対象x {peak[1]:.3f} カメラx {peak[2]:.3f}(振幅の端) / "
        f"5 フレームとも対象xとカメラxが一致し、カメラは ty 1.8・tz 6.5"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
