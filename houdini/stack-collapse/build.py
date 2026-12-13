# 積み木の崩れのノードを組んで cook し、上から順に倒れることと循環を確かめる(hython で実行)。
#   hython houdini/stack-collapse/build.py
# 組むもの: /obj/stack_collapse(geo)の中に line(6 点)→ attribwrangle(Points・snippet.vex)
#           box(0.72×0.36×0.72)→ copytopoints(箱を点の位置へ)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
N = 6
LOOP, FALL_GAP, FALL_DURATION = 6.0, 0.28, 1.0
END_X = [0.55, 1.0, 1.45, 1.9, 2.35, 2.8]
END_ROT_DEG = [-82, -96, -86, -100, -90, -94]


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)

    geo = hou.node("/obj").createNode("geo", "stack_collapse")
    line = geo.createNode("line")
    line.parm("dirx").set(0)
    line.parm("diry").set(1)
    line.parm("dist").set((N - 1) * 0.36)
    line.parm("points").set(N)

    w = geo.createNode("attribwrangle", "collapse")
    w.setInput(0, line)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    for name, label, value in (
        ("loop", "Loop", LOOP),
        ("fallGap", "Fall Gap", FALL_GAP),
        ("fallDuration", "Fall Duration", FALL_DURATION),
        ("on", "On", 1.0),
    ):
        add_float(w, name, label, value)

    box = geo.createNode("box")
    box.parm("sizex").set(0.72)
    box.parm("sizey").set(0.36)
    box.parm("sizez").set(0.72)
    copy = geo.createNode("copytopoints")
    copy.setInput(0, box)
    copy.setInput(1, w)
    copy.setDisplayFlag(True)

    def poses_at(seconds):
        hou.setFrame(seconds * hou.fps() + 1)  # $T = ($F - 1) / $FPS
        w.cook(force=True)
        assert not w.errors(), w.errors()
        return [
            (p.attribValue("progress"), p.attribValue("P"), p.attribValue("rot_z"))
            for p in w.geometry().points()
        ]

    # 押される前は全員立っている
    before = poses_at(1.0)
    assert len(before) == N
    assert all(p[0] == 0 for p in before), f"1.0s で倒れている {[p[0] for p in before]}"

    # 上から順に倒れる: 上の物ほど倒れ具合が進んでいる
    mid = poses_at(3.4)
    prog = [p[0] for p in mid]
    assert all(a <= b + 1e-6 for a, b in zip(prog, prog[1:])), f"倒れる順序が上からでない {prog}"
    assert prog[-1] == 1 and prog[0] < 0.5, f"3.4s の倒れ具合 {prog}"

    # 崩れた後は床の上で、回転が 82-100°、位置は終了姿勢の表どおり
    after = poses_at(4.4)
    for i, (pr, pos, rot) in enumerate(after):
        assert pr == 1, f"点 {i} が倒れ切っていない {pr}"
        assert abs(pos[0] - END_X[i]) < 1e-4, f"点 {i} の x {pos[0]}"
        deg = abs(math.degrees(rot))
        assert abs(deg - abs(END_ROT_DEG[i])) < 0.1, f"点 {i} の回転 {deg}°"
        end_y = (abs(math.sin(rot)) * 0.72 + abs(math.cos(rot)) * 0.36) / 2
        assert abs(pos[1] - end_y) < 1e-4, f"点 {i} が床の上にない y={pos[1]}"

    # off では倒れない
    w.parm("on").set(0.0)
    off = poses_at(3.4)
    assert all(p[0] == 0 for p in off), "off で倒れている"
    w.parm("on").set(1.0)

    # 循環: ループの頭と尻で姿勢が一致する(逆再生で積み直る)
    head = poses_at(0.0)
    tail = poses_at(LOOP)
    for a, b in zip(head, tail):
        assert abs(a[0] - b[0]) < 1e-4 and abs(a[1][0] - b[1][0]) < 1e-4, "頭と尻が一致しない"
        assert abs(a[1][1] - b[1][1]) < 1e-4 and abs(a[2] - b[2]) < 1e-4, "頭と尻が一致しない"

    copy.cook(force=True)
    assert not copy.errors(), copy.errors()
    per = len(box.geometry().prims())
    total = len(copy.geometry().prims())
    assert total == per * N, f"箱が {N} 個コピーされていない ({total} / {per})"
    return [
        f"t=3.4s の倒れ具合 下から {[round(p, 2) for p in prog]}(上から順)、"
        f"t=4.4s は全員倒れて回転 82-100°・箱 {N} 個"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
