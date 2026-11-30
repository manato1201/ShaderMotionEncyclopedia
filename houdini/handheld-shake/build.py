# 手持ちの揺れのカメラを組んで、揺れが小さく・ループでつながり・止まっていないことを確かめる(hython で実行)。
#   hython houdini/handheld-shake/build.py
# 組むもの: /obj/handheld_cam(cam)に snippet.py の setup_handheld で式を入れる
import os
import runpy
import statistics

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
LOOP, FREQ, SEED = 8.0, 1.5, 7
POS = (0.018, 0.014, 0.01)
ROT = (0.4, 0.5, 0.8)
BASE = {"tx": 0.45, "ty": 1.5, "tz": 1.55, "rx": -4.0, "ry": 16.0, "rz": 0.0}


def run(here=HERE):
    snippet = runpy.run_path(os.path.join(here, "snippet.py"))
    hou.setFps(24)
    cam = hou.node("/obj").createNode("cam", "handheld_cam")
    for k, v in BASE.items():
        cam.parm(k).set(v)
    snippet["setup_handheld"](cam, LOOP, FREQ, SEED, POS, ROT)

    def at(seconds):
        hou.setFrame(seconds * hou.fps() + 1)
        return {k: cam.parm(k).eval() for k in BASE}

    samples = [at(i / 24) for i in range(int(LOOP * 24) + 1)]
    for k, amp in zip(BASE, POS + ROT):
        vals = [s[k] - BASE[k] for s in samples]
        assert max(abs(v) for v in vals) <= amp + 1e-9, f"{k} の揺れが大きさ {amp} を超えた"
        assert statistics.pstdev(vals) > amp * 0.1, f"{k} がほとんど動いていない"
        assert abs(vals[0] - vals[-1]) < 1e-9, f"{k} がループの頭と尻でつながらない {vals[0]} / {vals[-1]}"
    for k in BASE:
        assert "handheld_fbm" in cam.parm(k).expression(), k
    sx = statistics.pstdev([s["tx"] for s in samples])
    sr = statistics.pstdev([s["rz"] for s in samples])
    return [f"6 つのパラメータに式・{len(samples)} フレーム: 揺れは指定の大きさ以内・t=0 と t={LOOP:g}s で一致・tx の標準偏差 {sx * 1000:.1f} mm・rz {sr:.2f}°"]


if __name__ == "__main__":
    for line in run():
        print(line)
