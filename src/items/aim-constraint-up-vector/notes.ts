/* エイム拘束とアップベクター — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/aim-constraint-up-vector.glsl|.hlsl・houdini/aim-constraint-up-vector/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "対象が常に目標を向く条件を思い浮かべて見る。上方向が保たれ裏返っていないかも確認する。",
  caution: "目標方向がアップベクターと平行に近づくと向きが定まらず跳ぶ場合がある。重みで部分的に向ける調整が要ることがある。",
  tips: ["上方向の基準を明示する", "アップベクターと平行に近い方向では重みを弱める"],
  methods: {
    three: {
      lang: "ts",
      notes: "公転を時間 t と比較の on だけで決める。位相は t / 8 の小数部で、係数は整数周期(1)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "勾配の計算を位相で進める。freq 11・cycles 1・amp 0.18 がデモとそろう。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・freq・cycles・amp を出し、time にキーを打つ",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと模様が光る",
      ],
      notes: "グリッドの各点に勾配の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
