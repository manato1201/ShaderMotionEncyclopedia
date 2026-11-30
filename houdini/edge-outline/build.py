# 輪郭線のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/edge-outline/build.py
# 組むもの: /obj/edge_outline(geo)の中に grid(XY・3.2 × 2・61 × 97 = 画素の代わり)
#          → attribwrangle(Points・DEPTH_VEX: 2 つの球の深度と法線)→ attribwrangle(Points・snippet.vex: 線)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
ROWS, COLS, SX, SY = 61, 97, 3.2, 2.0
PX = SX / (COLS - 1)  # 1 画素の大きさ
A = (-0.35, 0.0, 3.0, 0.65)  # 手前の球(画面の x, y、カメラからの距離、半径)
B = (0.45, 0.15, 4.2, 0.6)   # 奥の球

# 真正面(-Z 向き)から平行に見たときの、手前の物の深度と法線を点に書く(画像の深度と法線の代わり)
DEPTH_VEX = """
float best = 20.0;            // 背景の深度
vector nrm = {0, 0, 1};
vector spheres[] = array(set(%f, %f, %f), set(%f, %f, %f));
float radii[] = array(%f, %f);
for (int i = 0; i < 2; i++) {
    vector s = spheres[i];
    float dx = @P.x - s.x;
    float dy = @P.y - s.y;
    float h2 = radii[i] * radii[i] - dx * dx - dy * dy;
    if (h2 > 0.0) {
        float h = sqrt(h2);
        float d = s.z - h;    // 球の手前の面までの距離
        if (d < best) { best = d; nrm = set(dx, dy, h) / radii[i]; }
    }
}
f@depth = best;
v@nrm = nrm;
""" % (A[0], A[1], A[2], B[0], B[1], B[2], A[3], B[3])


def add_parm(node, template):
    ptg = node.parmTemplateGroup()
    ptg.append(template)
    node.setParmTemplateGroup(ptg)


def rho(p, s):
    return math.hypot(p[0] - s[0], p[1] - s[1])


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "edge_outline")
    grid = geo.createNode("grid")
    grid.parm("orient").set("xy")
    grid.parm("sizex").set(SX)
    grid.parm("sizey").set(SY)
    grid.parm("rows").set(ROWS)
    grid.parm("cols").set(COLS)

    depth = geo.createNode("attribwrangle", "depth_normal")
    depth.setInput(0, grid)
    depth.parm("class").set("point")
    depth.parm("snippet").set(DEPTH_VEX)

    w = geo.createNode("attribwrangle", "outline")
    w.setInput(0, depth)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, hou.IntParmTemplate("cols", "Columns", 1, default_value=(COLS,)))
    add_parm(w, hou.FloatParmTemplate("depth_threshold", "Depth Threshold", 1, default_value=(0.03,)))
    add_parm(w, hou.FloatParmTemplate("normal_threshold", "Normal Threshold", 1, default_value=(0.35,)))
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()

    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert all(n in names for n in ("depth", "nrm", "edge", "Cd")), names
    pts = [(p.position(), p.attribValue("edge")) for p in g.points()]
    edges = [pos for pos, e in pts if e > 0.5]
    assert len(edges) > 50, len(edges)
    # 線はすべて、どちらかの球の輪郭の円から 2 画素以内にある
    far = max(min(abs(rho(p, A) - A[3]), abs(rho(p, B) - B[3])) for p in edges)
    assert far <= 2 * PX, far
    # 背景と球の内側には線がない
    quiet = [e for pos, e in pts if min(abs(rho(pos, A) - A[3]), abs(rho(pos, B) - B[3])) > 3 * PX]
    assert max(quiet) < 0.01, max(quiet)
    # 手前の球が奥の球に重なる境目(A の輪郭で、B の円の内側)にも線がある
    overlap = [p for p in edges if abs(rho(p, A) - A[3]) <= 2 * PX and rho(p, B) < B[3] - 3 * PX]
    assert overlap, "重なりの境目に線がない"
    return [f"線の点 {len(edges)}・輪郭の円から最大 {far / PX:.2f} 画素・それ以外の点の edge 最大 {max(quiet):.3f}・重なりの境目の線 {len(overlap)} 点"]


if __name__ == "__main__":
    for line in run():
        print(line)
