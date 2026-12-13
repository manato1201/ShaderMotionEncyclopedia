# ズームとドリーの 2 台のカメラを組み、被写体・手前・奥で「見える幅」の倍率を確かめる(hython で実行)。
#   hython houdini/zoom-vs-dolly/build.py
# 組むもの: /obj/zoom_cam と /obj/dolly_cam(cam)に snippet.py の setup_zoom / setup_dolly でキーと固定値を入れる
import math
import os
import runpy

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def visible_width(cam, frame, z):
    """奥行き z の面で画面の横に収まる幅 = (tz - z) * aperture / focal"""
    tz = cam.parm("tz").evalAtFrame(frame)
    focal = cam.parm("focal").evalAtFrame(frame)
    aperture = cam.parm("aperture").eval()
    return (tz - z) * aperture / focal


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    obj = hou.node("/obj")
    zoom_cam = obj.createNode("cam", "zoom_cam")
    dolly_cam = obj.createNode("cam", "dolly_cam")

    # デモと同じ数値: 画角 46°・被写体の位置の高さ 3.0 → 距離 3.53、倍率 1.70
    subject_z = 0.0
    distance = 3.0 / (2 * math.tan(math.radians(46) / 2))
    magnification = 1.7
    frame_from, frame_to = 1, 60
    # 水平は縦の 1.6 倍の幅が見える物差し: 見える幅 4.8 = 距離 * aperture / focal
    aperture = zoom_cam.parm("aperture").eval()
    focal_from = distance * aperture / 4.8

    snippet["setup_zoom"](zoom_cam, subject_z, distance, focal_from, magnification, frame_from, frame_to)
    snippet["setup_dolly"](dolly_cam, subject_z, distance, focal_from, magnification, frame_from, frame_to)

    rows = {}
    for name, cam in (("zoom", zoom_cam), ("dolly", dolly_cam)):
        for label, z in (("subject", 0.0), ("front", 1.0), ("back", -4.0)):
            # 見える幅が 1 / r になれば、その面の物は r 倍大きく見える
            r = visible_width(cam, frame_from, z) / visible_width(cam, frame_to, z)
            rows[(name, label)] = r

    # 被写体はどちらもちょうど 1.70 倍
    assert abs(rows[("zoom", "subject")] - magnification) < 1e-4, rows
    assert abs(rows[("dolly", "subject")] - magnification) < 1e-4, rows
    # ズームはどの奥行きでも 1.70 倍(前後の比が変わらない)
    assert abs(rows[("zoom", "front")] - magnification) < 1e-4, rows
    assert abs(rows[("zoom", "back")] - magnification) < 1e-4, rows
    # ドリーは手前が速く(約 2.35 倍)、奥が遅い(約 1.24 倍)
    assert abs(rows[("dolly", "front")] - 2.35) < 0.01, rows
    assert abs(rows[("dolly", "back")] - 1.24) < 0.01, rows

    return [
        f"aperture {aperture:.4f}・focal {focal_from:.2f}・距離 {distance:.3f} → {distance / magnification:.3f}・"
        f"被写体は両方 ×{rows[('zoom', 'subject')]:.2f} / 手前 ズーム ×{rows[('zoom', 'front')]:.2f} "
        f"ドリー ×{rows[('dolly', 'front')]:.2f} / 奥 ズーム ×{rows[('zoom', 'back')]:.2f} "
        f"ドリー ×{rows[('dolly', 'back')]:.2f}"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
