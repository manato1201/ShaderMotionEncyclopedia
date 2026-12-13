# 立方体の回転キーを組んで、90 度と 180 度の位置を確かめる(hython で実行)。
import os
import runpy
import hou
HERE = os.path.dirname(os.path.abspath(__file__))
def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    cube = hou.node("/obj").createNode("null", "scene_cube")
    snippet["setup_cube_rotate"](cube, (44, 72, 116, 145))  # 24fps: 1.8s→3.0s 回転、止まって 4.8s→6.0s 回転
    ry = cube.parm("ry")
    mid = ry.evalAtFrame(58)
    side = ry.evalAtFrame(72)
    hold = ry.evalAtFrame(94)  # 止まっている区間
    end = ry.evalAtFrame(145)
    assert -90.0 < mid < 0.0, mid
    assert abs(side + 90.0) < 1e-4, side
    assert abs(hold + 90.0) < 1e-4, hold
    assert abs(end + 180.0) < 1e-4, end
    return [f"途中 ry {mid:.1f} 度 / 90 度の位置 {side:.1f} / 終わり {end:.1f}"]
if __name__ == "__main__":
    for line in run():
        print(line)
