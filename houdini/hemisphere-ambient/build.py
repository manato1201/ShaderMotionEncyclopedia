# 半球の環境光のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/hemisphere-ambient/build.py
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "hemisphere_ambient")
    src = geo.createNode("sphere")
    src.parm("type").set("polymesh")
    src.parm("rows").set(48)
    src.parm("cols").set(64)
    w = geo.createNode("attribwrangle", "shade")
    w.setInput(0, src)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "on", "On", 1.0)
    w.setDisplayFlag(True)
    w.cook(force=True)
    assert not w.errors(), w.errors()
    g = w.geometry()
    names = [a.name() for a in g.pointAttribs()]
    assert "env" in names and "Cd" in names, names
    top = max(g.points(), key=lambda pt: pt.position().y())
    bottom = min(g.points(), key=lambda pt: pt.position().y())
    top_env = top.attribValue("env")
    bottom_env = bottom.attribValue("env")
    assert top_env[2] > top_env[0], f"上の点が空色になっていない {top_env}"
    assert bottom_env[0] > bottom_env[2], f"下の点が地面色になっていない {bottom_env}"

    return [f"上の点 env={tuple(round(v, 2) for v in top_env)}・下の点 env={tuple(round(v, 2) for v in bottom_env)}"]


if __name__ == "__main__":
    for line in run():
        print(line)
