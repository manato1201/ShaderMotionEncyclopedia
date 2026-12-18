/* 手続き的歩行の足配置 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/procedural-gait-foot-placement.glsl|.hlsl・houdini/procedural-gait-foot-placement/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "足が石段 9 段の高さに合って置かれ、地面とのずれが 0 になること。off では平地の高さのまま足が浮く・めり込む。",
  caution: "置き場所の計算が粗いと足が滑ったり交差したりする。体の上下動や傾きの連動が不足すると機械的に見える。",
  tips: ["足の目標は移動の先読みで決める", "体の高さと傾きも連動させる"],
  methods: {
    three: {
      lang: "ts",
      notes: "石段と2本の脚の最小構成。足配置を段の高さに合わせる同じ計算で動かす。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "2本の脚の足配置を石段の高さ関数から決め、接地足を固定・遊脚を弧で運ぶ。off は平地高さで浮く・めり込む。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・step_height を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
