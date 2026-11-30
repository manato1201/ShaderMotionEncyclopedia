# 枠をくぐる場面転換のノードを組んで cook し、カメラの経路に沿って見える場所が入れ替わることを確かめる(hython で実行)。
#   hython houdini/portal-push/build.py
# 組むもの: /obj/portal_cam(cam。tz にキー)
#           /obj/portal_push(geo)の中に grid ×2(同じ位置の点を A と B の 2 組)→ attribwrangle(i@world)→ merge
#           → attribwrangle(Points・snippet.vex。cam は Camera の tx/ty/tz を参照)→ blast(visible が 0 の点を消す)
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))
RECT = (0.0, 1.24, 2.55)   # 開口の中心 x・半幅・高さ
PLANE_Z = 0.0


def add_parm(node, name, default, integer=False):
    ptg = node.parmTemplateGroup()
    vals = default if isinstance(default, tuple) else (default,)
    T = hou.IntParmTemplate if integer else hou.FloatParmTemplate
    ptg.append(T(name, name.title(), len(vals), default_value=vals))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()
    hou.setFps(24)
    cam = hou.node("/obj").createNode("cam", "portal_cam")
    cam.parm("ty").set(1.4)
    for frame, z in ((1, 7.0), (97, -4.5)):
        key = hou.Keyframe()
        key.setFrame(frame)
        key.setValue(z)
        key.setExpression("linear()")
        cam.parm("tz").setKeyframe(key)

    geo = hou.node("/obj").createNode("geo", "portal_push")
    tagged = []
    for world in (0, 1):
        g = geo.createNode("grid", f"room_{'ab'[world]}")
        g.parm("sizex").set(10)
        g.parm("sizey").set(24)
        g.parm("rows").set(49)
        g.parm("cols").set(21)
        g.parm("ty").set(1.0)
        tag = geo.createNode("attribwrangle", f"world_{'ab'[world]}")
        tag.setInput(0, g)
        tag.parm("snippet").set(f"i@world = {world};")
        tagged.append(tag)
    merge = geo.createNode("merge")
    merge.setInput(0, tagged[0])
    merge.setInput(1, tagged[1])
    w = geo.createNode("attribwrangle", "portal")
    w.setInput(0, merge)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_parm(w, "cam", (0.0, 0.0, 0.0))
    add_parm(w, "portal_rect", RECT)
    add_parm(w, "portal_z", PLANE_Z)
    add_parm(w, "portal_on", 1, integer=True)
    for axis in "xyz":
        w.parm(f"cam{axis}").setExpression(f'ch("/obj/portal_cam/t{axis}")')
    blast = geo.createNode("blast")
    blast.setInput(0, w)
    blast.parm("group").set("@visible==0")
    blast.parm("grouptype").set("points")
    blast.setDisplayFlag(True)

    per_room = 49 * 21

    def at(frame, on):
        hou.setFrame(frame)
        w.parm("portal_on").set(on)
        blast.cook(force=True)
        assert not w.errors() and not blast.errors(), (w.errors(), blast.errors())
        pts = w.geometry().points()
        vis = [(p.attribValue("world"), p.position()) for p in pts if p.attribValue("visible")]
        a = [pos for wd, pos in vis if wd == 0]
        b = [pos for wd, pos in vis if wd == 1]
        assert len(blast.geometry().points()) == len(vis)
        return cam.parm("tz").eval(), a, b

    z1, a1, b1 = at(30, 1)   # 枠の手前
    z2, a2, b2 = at(90, 1)   # くぐった後
    _, a3, b3 = at(30, 0)    # カット(枠の手前)
    assert z1 > 0 > z2, (z1, z2)
    # どの位置でも、A か B のどちらか 1 つだけが見える
    for a, b in ((a1, b1), (a2, b2), (a3, b3)):
        assert len(a) + len(b) == per_room, (len(a), len(b))
    assert 0 < len(b1) < per_room // 2 and all(p[2] < 0 for p in b1), "手前から見て、枠の中にだけ B が見えていない"
    assert 0 < len(a2) < per_room // 2 and all(p[2] > 0 for p in a2), "くぐった後、振り返った枠の中にだけ A が見えていない"
    assert len(b3) == 0, "カットのとき、手前から B が見えている"
    return [
        f"tz {z1:.2f}: B が {len(b1)} 点(枠の中だけ)/ tz {z2:.2f}: A が {len(a2)} 点(枠の向こうだけ)/ "
        f"カット: B 0 点・どのときも A と B の合計が {per_room} 点(重ならない)"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
