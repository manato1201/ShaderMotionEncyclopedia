# きめの勾配のカメラを組んで、キーの値と ease() の効き方を確かめる(hython で実行)。
#   hython houdini/texture-gradient/build.py
# 組むもの: /obj/texture_gradient_cam(cam)に snippet.py の setup_texture_gradient でキーを入れる
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    cam = hou.node("/obj").createNode("cam", "texture_gradient_cam")
    snippet["setup_texture_gradient"](cam)

    ty = cam.parm("ty").eval()
    rx = cam.parm("rx").eval()
    assert abs(ty - 1.7) < 1e-6, f"ty {ty} が目の高さ 1.7 でない"
    assert abs(rx - (-2.4)) < 1e-6, f"rx {rx} が -2.4 でない"

    tz = cam.parm("tz")
    rows = [(frame, tz.evalAtFrame(frame)) for frame in (1, 19, 37, 73, 109, 145)]
    values = dict(rows)
    for frame, expected in ((1, 7.0), (73, 3.0), (145, 7.0)):
        assert abs(values[frame] - expected) < 1e-4, \
            f"frame {frame}: tz {values[frame]} が {expected} でない"
    # ease() なので進み始めは直線補間より遅い(frame 19 は直線なら 6.0、実際は手前に残る)
    assert values[19] > 6.0 + 0.1, f"frame 19 の tz {values[19]} が直線補間 6.0 より手前にない"
    # 往復の真ん中(frame 37 と 109)はどちらも中間の 5.0 あたり
    for frame in (37, 109):
        assert abs(values[frame] - 5.0) < 0.05, f"frame {frame}: tz {values[frame]} が中間 5.0 でない"

    return [
        f"ty {ty:.1f}・rx {rx:.1f}°・tz は frame 1: {values[1]:.2f} → 73: {values[73]:.2f} → "
        f"145: {values[145]:.2f}(ease() の往復)"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
