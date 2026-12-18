/* ブレンドツリー — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/blend-tree.glsl|.hlsl・houdini/blend-tree/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";
const notes: ItemNotes = {
  lookFor: "後ろの半透明の残像2体が少し前の姿勢で、主役と並ぶと歩幅・腕振り・前傾が速度とともに増えていく様子が1枚でも読める。速度が上がると歩きから走りへ境目なく移り、off では境目の速度で姿勢が一瞬跳ぶ。床の帯の流れる速さも速度に合っている。",
  caution: "重みの合計が1を超えたり不足したりすると、姿勢が膨らんだり縮んだりする。歩行周期の位相をそろえないと、混ぜたときに脚が二重に見える。速度と歩幅・周期が合わないと滑る。",
  tips: [
    "重みは合計1になる三角形の窓で配る",
    "混ぜる動作どうしの位相(足が前に出る瞬間)をそろえる",
    "歩幅と周期を速度に比例させると滑りが消える",
  ],
  methods: {
    three: { lang: "ts", notes: "速度を正弦で往復させ、待機・歩き・走りの重みと歩幅・周期を速度から決める。off では境目で離散的に切り替える。", verified: true },
    glsl: { lang: "glsl", notes: "主役の箱を頂点シェーダーで同じ時間の式で動かす簡略版。デモ本体の人物や物の動きは TypeScript 側の同じ状態関数で決める。", verified: true },
    hlsl: { lang: "hlsl", notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。 dxc(Linux版 v1.10)でコンパイル確認済み。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd を色として表示し、value で効果の強さの分布を確かめる",
      ],
      notes: "グリッドの各点を同じ時間の式でずらし、状態の色を Cd、明るさを value に書く。on を 0 にすると比較の off の動きになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
