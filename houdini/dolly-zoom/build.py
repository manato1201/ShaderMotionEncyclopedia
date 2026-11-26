# ドリーズームのカメラを組んで、各フレームで「被写体の位置で見える幅」が一定かを確かめる(hython で実行)。
#   hython houdini/dolly-zoom/build.py
# 組むもの: /obj/dolly_cam(cam)に snippet.py の setup_dolly_zoom でキーと式を入れる
import math
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    cam = hou.node("/obj").createNode("cam", "dolly_cam")
    width, subject_z = 2.0, 0.0
    snippet["setup_dolly_zoom"](cam, subject_z, width, 18.0, 85.0, 1, 72)

    aperture = cam.parm("aperture").eval()
    rows = []
    for frame in (1, 18, 36, 54, 72):
        focal = cam.parm("focal").evalAtFrame(frame)
        tz = cam.parm("tz").evalAtFrame(frame)
        d = tz - subject_z
        fov = math.degrees(2 * math.atan(aperture / (2 * focal)))
        visible = 2 * d * math.tan(math.radians(fov) / 2)   # 被写体の位置で見える幅
        rows.append((frame, focal, tz, fov, visible))
        assert abs(visible - width) < 1e-4, f"frame {frame}: 見える幅 {visible} が {width} でない"

    focals = [r[1] for r in rows]
    assert abs(focals[0] - 18.0) < 1e-6 and abs(focals[-1] - 85.0) < 1e-6, focals
    assert all(a < b for a, b in zip(focals, focals[1:])), f"focal が単調に増えていない {focals}"
    # ease() なので途中は直線補間より遅れて始まる(加速と減速)
    linear_18 = 18.0 + (85.0 - 18.0) * (18 - 1) / (72 - 1)
    assert focals[1] < linear_18 - 1.0, f"frame 18 の focal {focals[1]} が直線補間 {linear_18} より小さくない"
    first, last = rows[0], rows[-1]
    return [
        f"aperture {aperture:.4f}・frame 1: focal {first[1]:.1f} 画角 {first[3]:.1f}° tz {first[2]:.3f} / "
        f"frame 72: focal {last[1]:.1f} 画角 {last[3]:.1f}° tz {last[2]:.3f}・見える幅は 5 フレームとも {width}"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
