# 層の視差のカメラを組み、4 つの層の点が画面の上で動く量を toNDC で測って、距離に反比例することを確かめる(hython で実行)。
#   hython houdini/parallax-layers/build.py
# 組むもの: /obj/truck_cam(cam)に snippet.py の setup_truck で式を入れる
#           /obj/layers(geo)の中に attribwrangle(Detail・4 点を作る)→ attribwrangle(Points・toNDC で画面の位置)
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
AMP, LOOP, CAM_Y, CAM_Z = 2.2, 8.0, 1.5, 7.0
LAYER_Z = (4.2, 0.0, -6.0, -20.0)

MAKE_POINTS = "\n".join(
    f"addpoint(0, set(0, 1.3, {z}));" for z in LAYER_Z
)
TO_NDC = 'v@ndc = toNDC(chs("camera"), @P);'


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    hou.setFps(24)
    cam = hou.node("/obj").createNode("cam", "truck_cam")
    snippet["setup_truck"](cam, AMP, LOOP, CAM_Y, CAM_Z)

    geo = hou.node("/obj").createNode("geo", "layers")
    pts = geo.createNode("attribwrangle", "layer_points")
    pts.parm("class").set("detail")
    pts.parm("snippet").set(MAKE_POINTS)
    ndc = geo.createNode("attribwrangle", "screen_pos")
    ndc.setInput(0, pts)
    ndc.parm("class").set("point")
    ndc.parm("snippet").set(TO_NDC)
    ptg = ndc.parmTemplateGroup()
    ptg.append(hou.StringParmTemplate("camera", "Camera", 1, default_value=(cam.path(),)))
    ndc.setParmTemplateGroup(ptg)

    def at(seconds):
        hou.setFrame(seconds * hou.fps() + 1)   # $T = ($F - 1) / $FPS
        ndc.cook(force=True)
        assert not ndc.errors(), ndc.errors()
        return cam.parm("tx").eval(), [p.attribValue("ndc")[0] for p in ndc.geometry().points()]

    tx0, x0 = at(0.0)             # カメラは右端
    tx1, x1 = at(LOOP / 2)        # 左端
    tx_loop, _ = at(LOOP)
    assert abs(tx0 - AMP) < 1e-6 and abs(tx_loop - AMP) < 1e-4, (tx0, tx_loop)
    assert abs(tx1 + AMP) < 1e-4, f"$T = loop/2 で tx が −amplitude にならない {tx1}"

    moves = [abs(b - a) for a, b in zip(x0, x1)]
    depths = [CAM_Z - z for z in LAYER_Z]
    ref = 1
    factors = [snippet["parallax_factor"](d, depths[ref]) for d in depths]
    for i, (m, f) in enumerate(zip(moves, factors)):
        ratio = m / moves[ref]
        assert abs(ratio - f) < 1e-3, f"層 {i}: 画面の動き の比 {ratio:.4f} が dRef/d = {f:.4f} と違う"
    assert all(a > b for a, b in zip(moves, moves[1:])), f"近い層ほど速く動いていない {moves}"
    return [
        f"tx {tx0:.3f} → {tx1:.3f} → {tx_loop:.3f}・画面の動き(NDC)"
        + " / ".join(f"{m:.4f}" for m in moves)
        + "・門の層に対する比 "
        + " / ".join(f"{m / moves[ref]:.3f}" for m in moves)
        + "(= dRef/d)"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
