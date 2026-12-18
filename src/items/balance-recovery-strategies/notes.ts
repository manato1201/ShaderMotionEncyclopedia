/* よろけ回復(足首・股関節・踏み出し) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/balance-recovery-strategies.glsl|.hlsl・houdini/balance-recovery-strategies/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "3回の押しで対処が変わること。踏み出しでは足の位置そのものが移り、体重が新しい基底へ乗る。",
  caution: "戦略の境界は個人の能力や地面の状態で変わる。実際には複数の戦略が混ざる。",
  tips: ["乱れの大きさで切り替える", "踏み出しで基底を移す"],
  methods: {
    three: {
      lang: "ts",
      notes: "押しの強さごとに姿勢のキーフレームを切り替える。off では常に対処が足首だけで、大きい押しで倒れる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "3段階の押しに対し、足首戦略(足首回りの傾き)・股関節戦略(体幹の逆傾き+腕振り)・踏み出し戦略(支持基底を移す足移動)の姿勢を計算して線画で描く。off は常に足首戦略で、強い押しでは倒れる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・push を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。hython では cook まで通るが、値の確認(build.py の検査)が通っていない。",
      verified: false,
    },
  },
};
export default notes;
