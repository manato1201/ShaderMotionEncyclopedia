/* 誤差拡散ディザ(フロイド・スタインバーグ法) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/floyd-steinberg-error-diffusion.glsl|.hlsl・houdini/floyd-steinberg-error-diffusion/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "濃淡の勾配が点の密度へ変換される様子と、誤差の伝播による虫食い状の癖を見る。平均値が保たれる点を確認する。",
  caution: "走査順に依存するため並列化しにくく、方向性の癖が出ることがある。",
  tips: ["固定した配分係数が虫食い状の癖の出方を決める", "色ごとに拡散すると色の偏りが出やすい"],
  methods: {
    three: {
      lang: "ts",
      notes: "板の模様を時間 t と比較の on だけで決める。位相は t / 5 の小数部で、係数は整数周期(4)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "点の格子の計算を位相で進める。freq 16・cycles 4・amp 0.54 がデモとそろう。",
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
