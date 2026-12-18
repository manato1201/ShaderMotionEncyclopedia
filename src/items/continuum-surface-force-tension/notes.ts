/* CSF表面張力モデル — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/continuum-surface-force-tension.glsl|.hlsl・houdini/continuum-surface-force-tension/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では主滴の縦横比が 1.00 付近へ戻り、小滴が吸い寄せられて合体する。off では平たく広がったまま小滴も寄らない点を見る。",
  caution: "圧力勾配と釣り合わないと静止液滴でも微小な流れが残る。曲率の計算精度が結果を大きく左右する。",
  tips: ["寄生流れの有無を確認する", "曲率計算を滑らかにする"],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。デモ本体とは別の最小形で、描画確認は未実施。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "on では水滴が球に近く戻り小滴 4 個が吸い寄せられて合体し、off では平たく広がる最小形。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxc(Linux版 v1.10、警告もエラー扱い)で VSMain/PSMain のコンパイルを確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on を出し、time にキーを打つ",
        "Cd と value(効果の強さ)が書かれる。レンダーでは Cd を色・発光に回す",
      ],
      notes: "グリッドの各点に Cd(見た目の色)と value(効果の強さ)を書く。on を 0 にすると比較の off になり value は 0 になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
