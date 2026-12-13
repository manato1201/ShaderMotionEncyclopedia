# 横移動(トラック)のカメラを組んで、tx の往復と向きの固定、手前と奥の視差の差を確かめる(hython で実行)。
#   hython houdini/truck-slide/build.py
# 組むもの: /obj/truck_cam(cam)に snippet.py の setup_truck で式を入れる
import math
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    cam = hou.node("/obj").createNode("cam", "truck_cam")
    # 24fps で 6 秒 = 144 フレーム。フレーム 1 から 145 までで 1 往復
    amplitude, frame_from, frame_to = 1.6, 1, 145
    base_y, base_z = 1.6, 8.0
    snippet["setup_truck"](cam, amplitude, frame_from, frame_to, base_y, base_z)

    expected = {1: -1.6, 37: 0.0, 73: 1.6, 109: 0.0, 145: -1.6}
    rows = []
    for frame, want in expected.items():
        tx = cam.parm("tx").evalAtFrame(frame)
        ty = cam.parm("ty").evalAtFrame(frame)
        tz = cam.parm("tz").evalAtFrame(frame)
        rot = [cam.parm(p).evalAtFrame(frame) for p in ("rx", "ry", "rz")]
        assert abs(tx - want) < 1e-4, f"frame {frame}: tx {tx} が {want} でない"
        assert abs(ty - base_y) < 1e-6 and abs(tz - base_z) < 1e-6, (frame, ty, tz)
        assert all(abs(r) < 1e-6 for r in rot), f"frame {frame}: 回転が 0 でない {rot}"
        rows.append((frame, tx))

    # 最大の横ずれ 1.6 のときの見かけのずれ: 手前は距離 5.0(z=3)、奥は距離 13.0(z=-5)
    front = math.degrees(math.atan(amplitude / 5.0))
    back = math.degrees(math.atan(amplitude / 13.0))
    assert abs(front - 17.7) < 0.05, front
    assert abs(back - 7.0) < 0.05, back
    assert abs((front - back) - 10.7) < 0.05, front - back
    # 画面上のずれの大きさは距離に反比例するので、比は 13/5 = 2.6
    assert abs((amplitude / 5.0) / (amplitude / 13.0) - 2.6) < 1e-9

    return [
        f"tx は frame 1・37・73・109・145 で "
        + "・".join(f"{tx:.2f}" for _, tx in rows)
        + f"、ty {base_y}・tz {base_z}・回転 0 のまま"
        + f"、見かけのずれは手前 {front:.1f}°・奥 {back:.1f}°・差 {front - back:.1f}°"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
