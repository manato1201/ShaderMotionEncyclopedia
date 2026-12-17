/* FK/IK切替とブレンド — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/fk-ik-blend-switch.glsl|.hlsl・houdini/fk-ik-blend-switch/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "切替の前後で先端位置が跳ばない条件を思い浮かべて見る。重みの変化に伴い姿勢が連続かも確認する。",
  caution: "混ぜた姿勢はどちらの意図とも一致しない中間状態になる。切替前に姿勢を一致させるスナップが有効な場合がある。",
  tips: ["切替前に両方式の姿勢を合わせる", "重みの変化は短時間で完了させる"],
  methods: {
    three: {
      lang: "ts",
      notes: "関節を時間 t と比較の on だけで決める。位相は t / 10 の小数部で、係数は整数周期(1)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "波の計算を位相で進める。freq 7・cycles 1・amp 0.38 がデモとそろう。",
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
      notes: "グリッドの各点に波の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
