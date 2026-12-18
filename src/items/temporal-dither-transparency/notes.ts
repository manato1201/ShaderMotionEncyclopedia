/* 時間ディザの半透明(点滅で薄く見せる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/temporal-dither-transparency.glsl|.hlsl・houdini/temporal-dither-transparency/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "人物の向こうの柱が透けて見えるかを見る。onでは細かい市松の点滅で人物全体が薄く見え、offでは人物が現れたり消えたりするだけである。",
  caution: "フレームレートが低いとちらつきが目立ち、動きのある場面では残像と干渉する。",
  tips: ["カメラにフェードインする障害物によく使う", "市松の位相をフレームで反転させるのが要点"],
  methods: {
    three: {
      lang: "ts",
      notes: "人物の全素材をカスタムシェーダーにし、画面座標の市松とフレームの偶奇で画素を捨てる。onでは濃さに応じて捨てる割合を変え、offでは全体を点滅させる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "濃さ 22〜62% を 2×2 のベイヤー配置とフレーム反転で作り、off では全体が点滅する最小形。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
