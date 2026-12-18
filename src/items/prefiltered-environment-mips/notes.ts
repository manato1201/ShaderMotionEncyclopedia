/* 粗さでぼける環境反射(プリフィルタ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/prefiltered-environment-mips.glsl|.hlsl・houdini/prefiltered-environment-mips/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "粗さを上げるほど映り込みとハイライトが広く溶ける様子。明るさが保たれることも見る。",
  caution: "ミップ段のぼけは分布の形と完全には一致しない。段の補間で継ぎ目が出ることがある。",
  tips: ["段を粗さに対応させる", "明るさの保存を見る"],
  methods: {
    three: {
      lang: "ts",
      notes: "金属球の粗さを段階的に変え、環境マップのプリフィルタ済みミップ段が選ばれる様子を実物で見せる。off は全て粗さ 0.05。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "粗さ 0.05〜0.90 の金属球 5 個で、粗いほど窓の映り込みが広くぼける最小形。参照ミップ段は粗さに対応させる。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
