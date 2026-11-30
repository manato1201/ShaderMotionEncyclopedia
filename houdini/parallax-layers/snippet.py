# 層の視差(Houdini / Python。カメラの横位置に式を入れる)
# カメラは向きを変えずに X へ行って戻る。tx の式は HScript の cos(引数は度)で書く。
#   tx = amplitude * cos(360 * $T / loop)
# 層は置くだけでよい(画面の速さは距離に反比例して自然に変わる)。
# 2D の重ね絵として層を動かすときは、層ごとの倍率 factor = ref_depth / depth を掛ける。
import hou


def setup_truck(cam, amplitude, loop, height, z):
    """cam: Camera ノード。既定の向き(-Z)のまま、高さ height・奥行き z の位置で横へ動かす"""
    cam.parm("tx").setExpression(f"{amplitude} * cos(360 * $T / {loop})")
    cam.parm("ty").set(height)
    cam.parm("tz").set(z)
    return cam


def parallax_factor(depth, ref_depth):
    """2D の層の速さの倍率(基準の層 = 1。近い層ほど大きい)"""
    return ref_depth / depth
