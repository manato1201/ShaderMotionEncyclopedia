# 肩越しの構図(オーバーショルダー)のカメラを組んで、始まりと終わりの位置・焦点距離・向きを確かめる(hython で実行)。
#   hython houdini/over-shoulder-shot/build.py
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
CAM_FROM, CAM_TO = (-0.55, 1.62, 3.4), (-0.55, 1.62, 2.9)
LOOK_FROM, LOOK_TO = (0.25, 1.35, -2.6), (0.25, 1.35, -2.6)
FOCAL_FROM, FOCAL_TO = 40.0, 40.0


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    obj = hou.node("/obj")
    cam = obj.createNode("cam", "over_shoulder_shot_cam")
    look = obj.createNode("null", "over_shoulder_shot_look")
    snippet["setup_over_shoulder_shot"](cam, look, CAM_FROM, CAM_TO, LOOK_FROM, LOOK_TO, FOCAL_FROM, FOCAL_TO, 1, 97)

    rows = []
    for frame in (1, 25, 49, 73, 97):
        hou.setFrame(frame)
        m = cam.worldTransform()
        pos = hou.Vector3(0, 0, 0) * m
        fwd = (hou.Vector3(0, 0, -1) * m - pos).normalized()
        tgt = hou.Vector3(0, 0, 0) * look.worldTransform()
        want = (tgt - pos).normalized()
        assert fwd.dot(want) > 0.9999, f"frame {frame}: カメラが見る点を向いていない {fwd} {want}"
        rows.append((frame, tuple(pos), cam.parm("focal").eval()))

    for axis in range(3):
        assert abs(rows[0][1][axis] - CAM_FROM[axis]) < 1e-6, rows[0]
        assert abs(rows[-1][1][axis] - CAM_TO[axis]) < 1e-6, rows[-1]
        vals = [r[1][axis] for r in rows]
        if CAM_TO[axis] > CAM_FROM[axis]:
            assert all(a <= b + 1e-9 for a, b in zip(vals, vals[1:])), vals
        elif CAM_TO[axis] < CAM_FROM[axis]:
            assert all(a >= b - 1e-9 for a, b in zip(vals, vals[1:])), vals
        else:
            assert all(abs(x - CAM_FROM[axis]) < 1e-6 for x in vals), vals
    assert abs(rows[0][2] - FOCAL_FROM) < 1e-6 and abs(rows[-1][2] - FOCAL_TO) < 1e-6, rows
    first, last = rows[0], rows[-1]
    return [
        f"位置 {first[1]} → {last[1]}・focal {first[2]:.0f} → {last[2]:.0f}"
        "・5 フレームとも Look At で見る点を向く"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
