/* 斑点模様のスポットノイズ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/spot-noise.glsl|.hlsl・houdini/spot-noise/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "個々の核の輪郭がどこまで残り、重なりでどう消えるか。継ぎ目なく一周する点も見る。",
  caution: "核が大きすぎると個々の形が目立ち、規則的なスタンプに見える。",
  tips: ["核の形で質感の方向性を設計できる", "密度と核サイズの比で被覆率が決まる"],
  methods: {
    three: {
      lang: "ts",
      notes: "円筒座標の格子ごとに核の位置・向き・大きさを乱数で決め、葉っぱ状の楕円を最大値で合成するシェーダー。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "核の格子 26×15、欠け率 32% で葉っぱ状の核を散らし、最大値で合成する斑点模様の最小形。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
