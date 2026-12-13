# カードの回転キーを組んで、裏返しの位置を確かめる(hython で実行)。
import os
import runpy
import hou
HERE = os.path.dirname(os.path.abspath(__file__))
def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    card = hou.node("/obj").createNode("null", "flip_card")
    snippet["setup_flip_card"](card, (44, 72, 116, 145))  # 24fps: 1.8s→3.0s 回転、止まって 4.8s→6.0s 回転
    ry = card.parm("ry")
    mid = ry.evalAtFrame(58)
    back = ry.evalAtFrame(72)
    hold = ry.evalAtFrame(94)  # 止まっている区間
    end = ry.evalAtFrame(145)
    assert 0.0 < mid < 180.0, mid
    assert abs(back - 180.0) < 1e-4, back
    assert abs(hold - 180.0) < 1e-4, hold
    assert abs(end - 360.0) < 1e-4, end
    return [f"途中 ry {mid:.1f} 度 / 裏 {back:.1f} / 表に戻る {end:.1f}"]
if __name__ == "__main__":
    for line in run():
        print(line)
