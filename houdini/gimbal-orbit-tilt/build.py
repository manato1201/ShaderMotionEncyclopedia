# ジンバルの回り込みと俯きのカメラを組んで、式で決まる位置と向きを確かめる(hython で実行)。
#   hython houdini/gimbal-orbit-tilt/build.py
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
FRAMES = (1, 121)


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    hou.setFps(24)
    obj = hou.node("/obj")
    cam = obj.createNode("cam", "gimbal_orbit_tilt_cam")
    look = obj.createNode("null", "gimbal_orbit_tilt_look")
    snippet["setup_gimbal_orbit_tilt"](cam, look)

    rows = []
    f0, f1 = FRAMES
    for frame in (f0, (f0 + f1) // 2, f1):
        hou.setFrame(frame)
        m = cam.worldTransform()
        pos = hou.Vector3(0, 0, 0) * m
        fwd = (hou.Vector3(0, 0, -1) * m - pos).normalized()
        tgt = hou.Vector3(0, 0, 0) * look.worldTransform()
        want = (tgt - pos).normalized()
        assert fwd.dot(want) > 0.9999, f"frame {frame}: カメラが見る点を向いていない {fwd} {want}"
        rows.append((frame, tuple(round(x, 3) for x in pos)))
    assert rows[0][1] != rows[1][1], f"カメラが動いていない {rows}"
    return [f"frame {rows[0][0]} 位置 {rows[0][1]} → frame {rows[-1][0]} 位置 {rows[-1][1]}・Look At で見る点を向く"]


if __name__ == "__main__":
    for line in run():
        print(line)
