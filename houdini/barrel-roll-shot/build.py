# バレルロール(視線の軸で一回転)のカメラを組んで、rz の回転と位置の固定を確かめる(hython で実行)。
#   hython houdini/barrel-roll-shot/build.py
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
CAM_POS = (0, 1.5, 4.8)


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    cam = hou.node("/obj").createNode("cam", "barrel_roll_shot_cam")
    for axis, value in zip("xyz", CAM_POS):
        cam.parm("t" + axis).set(value)
    cam.parm("focal").set(35.0)
    snippet["setup_barrel_roll_shot"](cam, 1, 169)

    rows = []
    for frame in (1, 43, 85, 127, 169):
        hou.setFrame(frame)
        rows.append((frame, cam.parm("rz").eval(),
                     tuple(cam.parm("t" + axis).eval() for axis in "xyz")))
    rzs = [r[1] for r in rows]
    assert abs(rzs[0]) < 1e-6 and abs(rzs[-1] + 360.0) < 1e-6, rzs
    assert all(a > b for a, b in zip(rzs, rzs[1:])), f"rz が単調に回っていない {rzs}"
    for r in rows:
        assert r[2] == CAM_POS, r
    return [f"rz 0 → -360(途中 {rows[2][1]:.0f})・位置 {CAM_POS} は固定"]


if __name__ == "__main__":
    for line in run():
        print(line)
