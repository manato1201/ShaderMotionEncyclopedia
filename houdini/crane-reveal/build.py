# クレーンのカメラを組み、各フレームで高さ・向き・壁越しの見通しを確かめる(hython で実行)。
#   hython houdini/crane-reveal/build.py
# 組むもの: /obj/crane_cam(cam)と /obj/crane_look(null)。snippet.py の setup_crane でキーと Look At を入れる
import math
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
CAM_FROM, CAM_TO = (0.0, 1.05, 4.4), (0.0, 5.4, 4.8)
LOOK_FROM, LOOK_TO = (0.0, 1.2, 1.6), (0.0, 0.9, -0.6)
WALL_FACE_Z, WALL_H = 1.775, 2.2          # 手前の壁(厚さ 0.35 の手前の面)と高さ
HIDDEN = (0.0, 0.6, -0.6)                 # 壁の向こうの台座の天面


def height_over_wall(cam_pos):
    """カメラから HIDDEN へ引いた線が、壁の面を通る高さ"""
    s = (cam_pos[2] - WALL_FACE_Z) / (cam_pos[2] - HIDDEN[2])
    return cam_pos[1] + (HIDDEN[1] - cam_pos[1]) * s


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    obj = hou.node("/obj")
    cam = obj.createNode("cam", "crane_cam")
    look = obj.createNode("null", "crane_look")
    snippet["setup_crane"](cam, look, CAM_FROM, CAM_TO, LOOK_FROM, LOOK_TO, 1, 73)

    rows = []
    for frame in (1, 19, 37, 55, 73):
        hou.setFrame(frame)
        m = cam.worldTransform()
        pos = hou.Vector3(0, 0, 0) * m
        fwd = (hou.Vector3(0, 0, -1) * m - pos).normalized()
        tgt = hou.Vector3(0, 0, 0) * look.worldTransform()
        want = (tgt - pos).normalized()
        assert fwd.dot(want) > 0.99999, f"frame {frame}: カメラが見る点を向いていない {fwd} {want}"
        dep = math.degrees(math.asin(-fwd[1]))
        rows.append((frame, pos[1], dep, height_over_wall(pos)))

    heights = [r[1] for r in rows]
    deps = [r[2] for r in rows]
    assert abs(heights[0] - CAM_FROM[1]) < 1e-6 and abs(heights[-1] - CAM_TO[1]) < 1e-6, heights
    assert all(a < b for a, b in zip(heights, heights[1:])), f"高さが単調に増えていない {heights}"
    assert all(a < b for a, b in zip(deps, deps[1:])), f"俯角が単調に増えていない {deps}"
    # ease() なので途中は直線補間より遅れて始まる
    linear_19 = CAM_FROM[1] + (CAM_TO[1] - CAM_FROM[1]) * (19 - 1) / (73 - 1)
    assert heights[1] < linear_19 - 0.2, f"frame 19 の高さ {heights[1]} が直線補間 {linear_19} より低くない"
    assert rows[0][3] < WALL_H, "始まりで壁の向こうが見えてしまっている"
    assert rows[-1][3] > WALL_H, "終わりで壁の向こうが見えていない"
    first, last = rows[0], rows[-1]
    return [
        f"高さ {first[1]:.2f} → {last[1]:.2f}・俯角 {first[2]:.1f}° → {last[2]:.1f}°・"
        f"台座への視線が壁を通る高さ {first[3]:.2f} → {last[3]:.2f}(壁 {WALL_H})・5 フレームとも Look At で見る点を向く"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
