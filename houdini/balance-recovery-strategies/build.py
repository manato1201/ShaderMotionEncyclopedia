# よろけ回復(足首・股関節・踏み出し)のノードを組んで cook し、結果を確かめる(hython で実行)。
#   hython houdini/balance-recovery-strategies/build.py
# 確認内容: on/off で色が変わること、value に幅があること、time 0 と loop で色が一致すること。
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
    geo = hou.node("/obj").createNode("geo", "balance_recovery_strategies")
    grid = geo.createNode("grid")
    grid.parm("orient").set("xy")
    grid.parm("sizex").set(8.0)
    grid.parm("sizey").set(4.5)
    grid.parm("rows").set(45)
    grid.parm("cols").set(80)
    w = geo.createNode("attribwrangle", "balance_recovery_strategies")
    w.setInput(0, grid)
    w.parm("class").set("point")
    w.parm("snippet").set(vex)
    add_float(w, "time", "Time", 0.0)
    add_float(w, "loop", "Loop", 10.0)
    add_float(w, "on", "On", 1.0)
    add_float(w, "push", "Push", 1.0)
    w.setDisplayFlag(True)

    def cook(time, on):
        w.parm("time").set(time)
        w.parm("on").set(on)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        g = w.geometry()
        names = [a.name() for a in g.pointAttribs()]
        assert "Cd" in names and "value" in names, names
        pts = g.points()
        vals = [p.attribValue("value") for p in pts]
        colors = [p.attribValue("Cd") for p in pts]
        positions = [p.position() for p in pts]
        return vals, colors, positions

    spread = 0.0
    time_vals = []  # 値が点ごとではなく、全体で1つの量のとき用に、時刻ごとの値も見る
    diff_onoff = 0.0
    # 押し(push)は各段の頭の 1/3 だけ立つ。段ごとに押しの位置(0.05・0.15・0.25)を変えて測る
    for frac in ((0 + 0.05) / 3, (1 + 0.15) / 3, (2 + 0.25) / 3):
        vals_on, colors_on, pos_on = cook(10.0 * frac, 1.0)
        _, colors_off, pos_off = cook(10.0 * frac, 0.0)
        spread = max(spread, max(vals_on) - min(vals_on))
        time_vals.append(max(vals_on))
        d_col = sum(abs(a[i] - b[i]) for a, b in zip(colors_on, colors_off) for i in range(3)) / len(colors_on)
        d_pos = sum(abs(a[i] - b[i]) for a, b in zip(pos_on, pos_off) for i in range(3)) / len(pos_on)
        diff_onoff = max(diff_onoff, d_col + d_pos)
    _, colors0, pos0 = cook(0.0, 1.0)
    _, colors_loop, pos_loop = cook(10.0, 1.0)
    spread = max(spread, max(time_vals) - min(time_vals))
    assert spread > 0.02, f"value の幅が小さい ({spread})"
    assert diff_onoff > 0.005, f"on/off で色・位置が変わらない ({diff_onoff})"
    diff_loop = max(abs(a[i] - b[i]) for a, b in zip(colors0, colors_loop) for i in range(3))
    diff_loop = max(diff_loop, max(abs(a[i] - b[i]) for a, b in zip(pos0, pos_loop) for i in range(3)))
    assert diff_loop < 1e-4, f"ループの頭と尻で色・位置がずれた ({diff_loop})"
    return [f"value 幅 {spread:.3f}・on/off差 {diff_onoff:.4f}・time 0 と 10 の Cd の差 {diff_loop:.2e}"]

if __name__ == "__main__":
    for line in run():
        print(line)
