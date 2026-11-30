# カールノイズのノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/curl-particles/build.py
# 組むもの: /obj/curl_particles(geo)の中に attribwrangle「lattice」(Detail・16 × 16 × 16 の格子の点、間隔 0.05)
#   → attribwrangle「curl」(Points・snippet.vex)
# 確かめ方: 格子の点の速度から発散 ∂vx/∂x + ∂vy/∂y + ∂vz/∂z を中心差分で求め、速度の大きさと比べる。
import os
import statistics

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
N = 16
H = 0.05

LATTICE = f"""
for (int k = 0; k < {N}; k++) for (int j = 0; j < {N}; j++) for (int i = 0; i < {N}; i++) {{
    int pt = addpoint(0, set(i, j, k) * {H});
    setpointattrib(0, "idx", pt, set(i, j, k));
}}
"""


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "curl_particles")
    lat = geo.createNode("attribwrangle", "lattice")
    lat.parm("class").set("detail")
    lat.parm("snippet").set(LATTICE)
    w = geo.createNode("attribwrangle", "curl")
    w.setInput(0, lat)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "freq", "Frequency", 1.3)
    add_float(w, "eps", "Epsilon", 0.01)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "v" in names and "v_grad" in names, names
    field = {}
    for p in g.points():
        i, j, k = (int(round(c)) for c in p.attribValue("idx"))
        field[(i, j, k)] = (p.attribValue("v"), p.attribValue("v_grad"))
    assert len(field) == N**3

    def div_ratio(which):
        divs, mags = [], []
        for i in range(1, N - 1):
            for j in range(1, N - 1):
                for k in range(1, N - 1):
                    f = lambda a, b, c: field[(a, b, c)][which]
                    d = (f(i + 1, j, k)[0] - f(i - 1, j, k)[0] + f(i, j + 1, k)[1] - f(i, j - 1, k)[1] + f(i, j, k + 1)[2] - f(i, j, k - 1)[2]) / (2 * H)
                    divs.append(abs(d))
                    v = f(i, j, k)
                    mags.append((v[0] ** 2 + v[1] ** 2 + v[2] ** 2) ** 0.5)
        return statistics.mean(divs), statistics.mean(mags)

    dc, mc = div_ratio(0)
    dg, mg = div_ratio(1)
    assert mc > 0.1 and mg > 0.1, f"速度が小さすぎる (curl {mc:.3f}, grad {mg:.3f})"
    rc, rg = dc / mc, dg / mg
    assert rc < 0.05, f"curl の発散が 0 に近くない(発散 ÷ 速さ {rc:.4f})"
    assert rg > 20 * rc, f"勾配の流れとの差が小さい(curl {rc:.4f} / 勾配 {rg:.4f})"
    return [f"発散の平均 ÷ 速さの平均 curl {rc:.4f} / 勾配 {rg:.3f}({(N - 2) ** 3} 点・格子の間隔 {H})"]


if __name__ == "__main__":
    for line in run():
        print(line)
