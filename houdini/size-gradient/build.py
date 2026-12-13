# 大きさの勾配の点を組んで、strength 0(実寸が同じ)と 1(見かけがそろう)を確かめる(hython で実行)。
#   hython houdini/size-gradient/build.py
# 組むもの: /obj/size_gradient(geo) の中に attribwrangle(Detail・snippet.vex)
import math
import os

import hou

HERE = os.path.dirname(os.path.abspath(__file__))

COUNT = 6
SPACING = 1.9
BASE_SIZE = 1.0
REFERENCE_INDEX = 2
CAMERA_POS = (2.2, 1.7, 4.2)


def add_float(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def add_int(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.IntParmTemplate(name, label, 1, default_value=(default,)))
    node.setParmTemplateGroup(ptg)


def add_vector(node, name, label, default):
    ptg = node.parmTemplateGroup()
    ptg.append(hou.FloatParmTemplate(name, label, 3, default_value=default))
    node.setParmTemplateGroup(ptg)


def expected_distances():
    return [
        math.dist(CAMERA_POS, (0.0, 0.0, -i * SPACING)) for i in range(COUNT)
    ]


def run(here=HERE):
    with open(os.path.join(here, "snippet.vex"), encoding="utf-8") as f:
        vex = f.read()

    geo = hou.node("/obj").createNode("geo", "size_gradient")
    w = geo.createNode("attribwrangle", "size_gradient")
    w.parm("class").set("detail")
    w.parm("snippet").set(vex)
    add_int(w, "count", "Count", COUNT)
    add_float(w, "spacing", "Spacing", SPACING)
    add_float(w, "base_size", "Base Size", BASE_SIZE)
    add_int(w, "reference_index", "Reference Index", REFERENCE_INDEX)
    add_float(w, "strength", "Strength", 0.0)
    add_vector(w, "camera_pos", "Camera Pos", CAMERA_POS)
    w.setDisplayFlag(True)

    distances = expected_distances()
    reference_distance = distances[REFERENCE_INDEX]
    rows = {}
    for strength in (0.0, 1.0):
        w.parm("strength").set(strength)
        w.cook(force=True)
        assert not w.errors(), w.errors()
        points = w.geometry().points()
        assert len(points) == COUNT, f"点の数 {len(points)} が {COUNT} でない"
        sizes = [p.attribValue("size") for p in points]
        apparents = [p.attribValue("apparent") for p in points]
        rows[strength] = (sizes, apparents)

        # 基準の点はどちらの strength でも実寸が変わらない
        assert abs(sizes[REFERENCE_INDEX] - BASE_SIZE) < 1e-5, sizes
        for i, (size, apparent) in enumerate(zip(sizes, apparents)):
            expected = BASE_SIZE * (distances[i] / reference_distance) ** strength
            assert abs(size - expected) < 1e-4, (strength, i, size, expected)
            assert abs(apparent - size / distances[i]) < 1e-5, (strength, i)

    # strength 0: 実寸は全部同じで、見かけは奥ほど小さい(奥/手前は約 0.36)
    sizes0, apparents0 = rows[0.0]
    assert all(abs(s - BASE_SIZE) < 1e-5 for s in sizes0), sizes0
    assert all(a > b for a, b in zip(apparents0, apparents0[1:])), apparents0
    ratio0 = apparents0[-1] / apparents0[0]
    assert abs(ratio0 - distances[0] / distances[-1]) < 1e-4, ratio0

    # strength 1: 実寸は奥ほど大きく、見かけは全部そろう(手前は基準より小さく、奥は大きい)
    sizes1, apparents1 = rows[1.0]
    assert all(a < b for a, b in zip(sizes1, sizes1[1:])), sizes1
    assert sizes1[0] < BASE_SIZE < sizes1[-1], sizes1
    assert max(apparents1) - min(apparents1) < 1e-5, apparents1

    return [
        f"点 {COUNT} 個・間隔 {SPACING}・基準距離 {reference_distance:.2f} / "
        f"strength 0: 実寸は全部 {BASE_SIZE}、見かけ比 奥/手前 {ratio0:.2f} / "
        f"strength 1: 実寸 手前 {sizes1[0]:.2f} → 奥 {sizes1[-1]:.2f}、見かけは全部 {apparents1[0]:.3f}"
    ]


if __name__ == "__main__":
    for line in run():
        print(line)
