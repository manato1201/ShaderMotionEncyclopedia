/* 誤りフィードバックの区別 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/error-feedback-distinctness.glsl|.hlsl・houdini/error-feedback-distinctness/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "失敗の瞬間に画面が横へ揺れて減衰し、元の位置へ戻る点を見る。off では成功と同じ弾み上がりになり、失敗だと読み取りにくい。",
  caution: "揺れだけでは何が悪いかは伝わらないため、理由の表示が併せて要る。大きな揺れは対象を読みにくくする。",
  tips: ["理由の文言を必ず添える", "揺れは小さく短くする"],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。デモ本体とは別の最小形で、描画確認は未実施。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "失敗時に振幅が exp(-3.2t) で減衰する約 9Hz の横揺れを与え、off では成功と同じ弾みに替える最小形。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
