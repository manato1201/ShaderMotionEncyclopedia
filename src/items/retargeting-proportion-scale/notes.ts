/* リターゲットと体格差の補正 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/retargeting-proportion-scale.glsl|.hlsl・houdini/retargeting-proportion-scale/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では高い人の歩幅が大きく回転数が低く、低い人は逆になって、どちらも接地した足が地面と合う。off では同じ歩幅・回転数のまま足が滑る点を見る。",
  caution: "比率差が大きいと、補正しても元の演技の意図が崩れる場合がある。接触の保持には追加のIK補正が要る。",
  tips: ["接地と接触を優先して補正する", "比率差が大きい場合は演技の調整を検討する"],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。デモ本体とは別の最小形で、描画確認は未実施。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "歩幅を脚長×0.92 に比例させ回転数を地面速度へ合わせる最小形。off は同じ歩幅をそのまま移す。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
