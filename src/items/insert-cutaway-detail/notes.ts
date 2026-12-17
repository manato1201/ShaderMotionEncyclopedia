/* 挿入画で細部と時間をつなぐ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/insert-cutaway-detail.glsl|.hlsl・houdini/insert-cutaway-detail/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "挿入される細部が全体のどこに当たるか分かるかを見る。挿入の前後で時間の流れが自然かも確認する。",
  caution: "挿入が多すぎると本筋が途切れる。細部と本筋の関係が弱いと意味不明になる。",
  tips: ["物語に効く細部を選ぶ", "前後の画と色調をそろえる"],
  methods: {
    three: {
      lang: "ts",
      notes: "点群を時間 t と比較の on だけで決める。位相は t / 6 の小数部で、係数は整数周期(1)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "点の格子の計算を位相で進める。freq 14・cycles 1・amp 0.48 がデモとそろう。",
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
      notes: "グリッドの各点に点の格子の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
