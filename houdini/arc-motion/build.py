# 弧を描く動きの対象を組んで、各キーのフレームで位置が円弧の式と一致するかを確かめる(hython で実行)。
#   hython houdini/arc-motion/build.py
# 組むもの: /obj/arc_subject(geo)に snippet.py の setup_arc_motion で tx・ty・rz のキーを入れる
import math
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    subject = hou.node("/obj").createNode("geo", "arc_subject")
    fps = 24
    snippet["setup_arc_motion"](subject, fps=fps, frame_from=1)
    subject.cook()

    # キーを打ったフレーム(1 + 6 の倍数)で、式の値と一致するか確かめる
    rows = []
    for offset in range(0, int(6.0 * fps) + 1, 6):
        frame = 1 + offset
        t = offset / fps
        u, _direction = snippet["arc_progress"](t)
        expected_x, expected_y = snippet["arc_point"](u)
        tx = subject.parm("tx").evalAtFrame(frame)
        ty = subject.parm("ty").evalAtFrame(frame)
        rows.append((frame, tx, ty))
        assert abs(tx - expected_x) < 1e-4, f"frame {frame}: tx {tx} が式の {expected_x} でない"
        assert abs(ty - expected_y) < 1e-4, f"frame {frame}: ty {ty} が式の {expected_y} でない"
        assert 1.0 - 1e-6 <= ty <= 1.9 + 1e-6, f"frame {frame}: ty {ty} が 1.0..1.9 の外"
        assert -1.6 - 1e-6 <= tx <= 1.6 + 1e-6, f"frame {frame}: tx {tx} が -1.6..1.6 の外"

    # 始点と終点は A(-1.6, 1.0) に戻り、途中で頂点近く(高さ 1.9 付近)まで上がる
    assert abs(rows[0][1] + 1.6) < 1e-4 and abs(rows[0][2] - 1.0) < 1e-4, rows[0]
    assert abs(rows[-1][1] + 1.6) < 1e-4 and abs(rows[-1][2] - 1.0) < 1e-4, rows[-1]
    peak = max(rows, key=lambda row: row[2])
    assert peak[2] > 1.89, f"頂点の高さ {peak[2]} が 1.9 付近まで上がっていない"
    radius = snippet["arc_radius"]()
    assert abs(radius - 1.8722) < 1e-3, radius
    return [
        f"半径 R {radius:.2f}・frame 1: tx {rows[0][1]:.2f} ty {rows[0][2]:.2f} / "
        f"頂点付近 frame {peak[0]}: tx {peak[1]:.2f} ty {peak[2]:.2f} / "
        f"frame {rows[-1][0]} で A に戻る・{len(rows)} キーとも円弧の式と一致"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
