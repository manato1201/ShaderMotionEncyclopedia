/* 深度フォグ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/depth-fog.glsl|.hlsl・houdini/depth-fog/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "奥へ続く並木と灯籠が、遠いものほど霧の色に沈んで輪郭が弱くなる。手前のものは色がはっきり残り、距離の差が空気の厚さとして読める。",
  caution: "深度は near と far の間で非線形に詰まるので、そのまま使うと手前だけに霧が寄る。線形の深度へ直してから濃さを決める。空(深度が far の所)は霧の色で塗り切れる。",
  tips: [
    "濃さは指数 1 − exp(−密度 × 深度) にすると、遠方で自然に飽和する",
    "霧の色は背景色に合わせると、遠景が背景へ溶ける",
    "near を大きく取るほど深度の精度が上がる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "深度テクスチャつきの描画先へ描き、色と深度の両方を板の GLSL へ渡す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。深度を線形の深度へ直してから指数で混ぜる(Houdini 版はカメラからの距離で近似する)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を、色と深度のテクスチャ入力で書いたもの。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで density を出し、カメラからの距離で色が寄るのを見る",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は cook して Cd 属性と値の範囲を確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
