/* ズームブラー — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/zoom-blur.glsl|.hlsl・houdini/zoom-blur/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "板の絵では、通りの奥の中心だけが比較的シャープで、建物や街灯が中心から放射状に伸びて流れる。強さが脈打つたびに突進するような勢いが強まり、弱まると元の街並みが戻ってくる。",
  caution:
    "読む点が少ないと、伸びた筋が段々になって見える。24 点でも強いぼかしでは段が出るので、実制作では点数を増やすか、方向に沿ったぼかしを 2 段階に分ける。中心の位置が被写体からずれると、ただの酔う絵になる。",
  tips: [
    "中心へ向かう線分上の平均が本体。中心に近い画素ほど移動量が小さく自然にシャープになる",
    "強さを時間で脈打たせると、静止画のぼかしが「突進」の動きに変わる",
    "街灯のような点光源があると、放射状の筋が一番よく見える",
    "被写体を中心に置く構図と相性がよい。中心は uniform で動かせる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "小さな街の舞台を別カメラで描画先に描き、その絵に GLSL タブのシェーダーを掛けた板を置く。強さは update で 2 周期に脈打たせる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。各画素から中心へ向かう線分上の 24 点を平均する。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算をテクスチャとサンプラーを使う形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 3.2 × 2.0、Rows 100・Columns 160 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで strength・effect_on を出す",
        "Cd を発光に回すと、放射状に伸びた絵が見える。value はぼけの長さ",
      ],
      notes:
        "グリッドを画面とみなし、手続き的な絵を中心へ向かう 24 点で平均する。effect_on を 0 にすると元の絵になる。",
      verified: true,
    },
  },
};
export default notes;
