/* 乗り越え — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/mantling.glsl|.hlsl・houdini/mantling/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";
const notes: ItemNotes = {
  lookFor: "手が障害物の天面につく瞬間に体の上昇が始まり、片膝が天面に乗ってから体が向こう側へ移る。跳躍の off では手を使わず放物線で越えるので、重さの感じがまったく違う。",
  caution: "手の接触より先に体が上がると、見えない力で浮いているように見える。手つき・膝上げ・着地の順序と、各段階で体の高さがどう変わるかをそろえることが芯。",
  tips: [
    "段階を分けて各段階の体の高さを先に決める",
    "手がついたら腕は伸ばして体を支える形にする",
    "着地では膝を曲げて衝撃を受け、すぐ次の歩行へつなぐ",
  ],
  methods: {
    three: { lang: "ts", notes: "時刻だけから決まる状態関数 mantleState で位置・前傾・腕・膝の角度を決める。往路と復路で向きを反転してループを閉じる。", verified: true },
    glsl: { lang: "glsl", notes: "主役の箱を頂点シェーダーで同じ時間の式で動かす簡略版。デモ本体の人物や物の動きは TypeScript 側の同じ状態関数で決める。", verified: true },
    hlsl: { lang: "hlsl", notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd を色として表示し、value で効果の強さの分布を確かめる",
      ],
      notes: "グリッドの各点を同じ時間の式でずらし、状態の色を Cd、明るさを value に書く。on を 0 にすると比較の off の動きになる。",
      verified: true,
    },
  },
};
export default notes;
