# 傾けた画面のカメラを組んで、rz が ±18° を往復し位置が固定かを確かめる(hython で実行)。
#   hython houdini/dutch-angle/build.py
# 組むもの: /obj/dutch_cam(cam)に snippet.py の setup_dutch_angle で rz のキーを入れる
import math
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    cam = hou.node("/obj").createNode("cam", "dutch_cam")
    snippet["setup_dutch_angle"](cam)

    # 24fps・6 秒周期: frame 1 = 0s、37 = 1.5s、73 = 3s、109 = 4.5s、145 = 6s
    expected = {1: 0.0, 37: -18.0, 73: 0.0, 109: 18.0, 145: 0.0}
    for frame, roll in expected.items():
        rz = cam.parm("rz").evalAtFrame(frame)
        assert abs(rz - roll) < 1e-4, f"frame {frame}: rz {rz} が {roll} でない"
        pos = tuple(cam.parm(name).evalAtFrame(frame) for name in ("tx", "ty", "tz"))
        assert all(abs(a - b) < 1e-6 for a, b in zip(pos, (0.0, 1.8, 7.0))), (
            f"frame {frame}: 位置 {pos} が固定でない"
        )

    pitch = math.degrees(math.atan2(1.2 - 1.8, 7.0 - 0.0))
    rx = cam.parm("rx").eval()
    assert abs(rx - pitch) < 1e-4, f"rx {rx} が見る点 (0, 1.2, 0) 向きの {pitch} でない"
    assert cam.parm("ry").eval() == 0.0, "ry が 0 でない"

    return [
        f"位置 (0, 1.8, 7) 固定・rx {rx:.2f}°・rz は frame 1/37/73/109/145 で "
        "0°/-18°/0°/+18°/0°(24fps・6 秒周期・sin。rz の正は Three.js 版のロールと逆向き)"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
