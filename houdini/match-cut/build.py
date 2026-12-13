# マッチカットの輪の回転キーを組んで、切り替えの前後で回転が止まらないか確かめる(hython で実行)。
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    ring = hou.node("/obj").createNode("null", "match_ring")
    snippet["setup_match_cut"](ring, 1, 145)  # 24fps で 6 秒
    rz = ring.parm("rz")
    before = rz.evalAtFrame(72)   # 切り替え(3.0s)の直前
    at = rz.evalAtFrame(73)       # 切り替えのフレーム
    after = rz.evalAtFrame(74)
    assert abs(at - 180.0) < 1.0, at
    assert before < at < after, (before, at, after)
    return [f"切り替え前後 rz {before:.1f} -> {at:.1f} -> {after:.1f} 度(止まらない)"]


if __name__ == "__main__":
    for line in run():
        print(line)
