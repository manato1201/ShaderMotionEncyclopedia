/* アイリス(円で閉じて開く) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/iris-wipe.glsl|.hlsl・houdini/iris-wipe/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "柱の部屋のマネキンの胸のあたりへ向かって、細い光の縁を持つ円が四方から縮み、最後の一点まで主役を残して閉じる。暗いまま一拍おいて、今度は草むらに立つマネキンの位置から円が広がる。主役は画面の中心ではないのに、円はいつも主役を中心にしている。off では同じ時刻に絵がぱっと切り替わり、視線が一瞬迷う。",
  caution: "円の中心を画面の中心に固定すると、主役が端にいるとき先に主役が隠れてしまう。中心は毎フレーム主役の位置を画面へ写して求める。半径は画面の縦横比をそろえた距離で測らないと楕円になる。開ききった半径は「中心から最も遠い角」までにしないと、角が塗り残る。",
  tips: [
    "円の中心 = 主役の世界座標を ViewProj で写した位置。カメラが動いても主役を追う",
    "閉じきった後に 0.2〜0.3 秒の暗転を挟むと、場面が変わったことがはっきりする",
    "閉じる側と開く側で、主役の画面上の位置を近づけておくと、視線が動かずにつながる",
    "縁に細い光の線を入れると、円の動きが暗い場面でも読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "createIris は画面全体の板を 1 枚作り、onBeforeRender で撮影カメラのときだけ描く(舞台裏のカメラでは消える)。デモは 2 つの場面を同じ場所に組み、timeline で円の開き具合と見せる場面を決めて iris.set を呼んでいるだけ。off は円を出さず、同じ時刻に場面だけを入れ替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ふつうは画面全体の板やポスト処理に掛けるが、ここではハーネスで描けるように物の色に直接掛け、場面 A / B の入れ替えは色合いで表している。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "こちらは本来の形のポスト処理: 頂点バッファなしで画面全体の三角形を描き、2 つの場面の絵のうち今の場面を出して円の外を塗りつぶす。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP(Primitive Type: Points、Orientation: XY、Size 1 × 1、Center 0.5, 0.5)で画面を表す点の格子を置く",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、camera(カメラのパス)・subject・loop・ink をスペアパラメータで出す",
        "主役の位置は toNDC(カメラ, 位置)で 0..1 の画面の位置へ写す。縦横比はカメラの resx / resy から読む",
        "mask 属性(1 = 見える)を Cd や合成のマスクに使う。開き具合は VEX の smooth で決めている(Three.js 版の inOutCubic とは曲線が少し違う)",
      ],
      notes: "hython(Houdini 22.0)で 81 × 81 点の画面で組み、t=0 で全部見え、t=3.5 で閉じきり、t=5.2 で開ききること、閉じる途中(t=2.9)では見える点の重心が主役の画面上の位置(Python で同じ投影を計算)と一致し、縦横比をそろえた距離で内外がきれいに分かれる(真円)ことを確かめている(houdini/iris-wipe/build.py)。",
      verified: true,
    },
  },
};
export default notes;
