# 押し出しの2場面を組んで、境目に隙間が無いか確かめる(hython で実行)。
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    obj = hou.node("/obj")
    a = obj.createNode("null", "scene_a")
    b = obj.createNode("null", "scene_b")
    width = 4.4
    snippet["setup_slide_push"](a, b, width, 44, 72)
    rows = []
    for frame in (44, 51, 58, 65, 72):
        xa = a.parm("tx").evalAtFrame(frame)
        xb = b.parm("tx").evalAtFrame(frame)
        assert abs((xb - xa) - width) < 1e-4, (frame, xa, xb)
        rows.append((frame, xa, xb))
    return [f"frame {rows[0][0]}: A {rows[0][1]:.2f} B {rows[0][2]:.2f} / "
            f"frame {rows[-1][0]}: A {rows[-1][1]:.2f} B {rows[-1][2]:.2f}・差は常に {width}"]


if __name__ == "__main__":
    for line in run():
        print(line)
