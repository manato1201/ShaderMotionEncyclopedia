/* 距離場へのノイズ変位 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sdf-noise-displacement.glsl|.hlsl・houdini/sdf-noise-displacement/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では球の輪郭自体が凹凸になり、凹みが暗く、上向きの面に苔が付く。off の滑らかな球と比べ、陰影が凹凸に追随する点を見る。",
  caution: "頂点変位で作る場合はメッシュの密度が足りないと細かい凹凸が出ない。変位後は法線を再計算しないと陰影が形に追随しない。",
  tips: ["振幅と周波数の積を抑え、輪郭が破綻しない範囲に収める", "距離場で描く場合は勾配が大きいとレイが表面を飛び越えるため安全率を下げる"],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。デモ本体とは別の最小形で、描画確認は未実施。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "球の輪郭と表面を 4 オクターブ相当のノイズで押し引きし、上向きの面へ苔を付ける最小形。デモ側は頂点変位で岩を作る。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
