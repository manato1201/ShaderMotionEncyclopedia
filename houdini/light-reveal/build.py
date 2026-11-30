# 暗転から明かりがつくノードを組んで cook し、環境光 → キー → 逆光の順に項が上がることを確かめる(hython で実行)。
#   hython houdini/light-reveal/build.py
# 組むもの: /obj/light_reveal(geo)の中に sphere(Polygon Mesh)→ normal(点の法線)→ attribwrangle(Points・snippet.vex)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
CUES = {"ambient": (0.6, 1.6), "key": (2.2, 3.2), "rim": (3.8, 4.6), "out": (7.0, 7.8)}


def add_parm(node, name, default):
    ptg = node.parmTemplateGroup()
    vals = default if isinstance(default, tuple) else (default,)
    ptg.append(hou.FloatParmTemplate(name, name.title(), len(vals), default_value=vals))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)
    geo = hou.node("/obj").createNode("geo", "light_reveal")
    sphere = geo.createNode("sphere")
    sphere.parm("type").set("polymesh")
    sphere.parm("rows").set(24)
    sphere.parm("cols").set(48)
    nrm = geo.createNode("normal")
    nrm.setInput(0, sphere)
    nrm.parm("type").set(0)   # 点の法線
    w = geo.createNode("attribwrangle", "reveal")
    w.setInput(0, nrm)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for name, (a, b) in CUES.items():
        add_parm(w, f"{name}_from", a)
        add_parm(w, f"{name}_to", b)
    add_parm(w, "cam", (0.0, 0.0, 5.0))
    add_parm(w, "key_dir", (-0.6, 0.55, 0.6))
    add_parm(w, "rim_dir", (0.5, 0.5, -0.7))
    w.setDisplayFlag(True)

    def at(seconds):
        hou.setFrame(seconds * hou.fps() + 1)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        pts = w.geometry().points()
        return {k: max(p.attribValue(k) for p in pts) for k in ("ambient", "key", "rim")}

    dark, amb, key, full, end = at(0.0), at(1.8), at(3.4), at(5.0), at(8.0)
    assert max(dark.values()) < 1e-6, f"t=0 で暗転になっていない {dark}"
    assert amb["ambient"] > 0.9 and amb["key"] < 1e-6 and amb["rim"] < 1e-6, f"1.8s で環境光だけでない {amb}"
    assert key["key"] > 0.9 and key["rim"] < 1e-6, f"3.4s でキーまでになっていない {key}"
    assert full["rim"] > 0.05, f"5.0s で逆光の項がない {full}"
    assert max(end.values()) < 1e-6, f"8.0s で暗転に戻っていない {end}"
    return [
        f"最大値 0s {max(dark.values()):.2f} / 1.8s 環境光 {amb['ambient']:.2f} だけ / 3.4s +キー {key['key']:.2f} / "
        f"5.0s +逆光 {full['rim']:.2f} / 8.0s 暗転"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
