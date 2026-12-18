/* 前腕のねじれ分散（ツイストボーン） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/twist-bone-distribution.glsl|.hlsl・houdini/twist-bone-distribution/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "袖口から手首へ、肌色の前腕を走る赤と青の縦線が螺旋になる様子を見る。onではねじれが前腕全体になだらかに広がり、offでは手首近くに集中して細く潰れる。手の向きが回転量を示す。",
  caution: "分散しすぎると肘まで回って見える。手首側ほど多く回す配分が自然。",
  tips: ["補助ボーンに回転の一部ずつを渡す", "ねじれ量に応じて少し膨らませると潰れが減る"],
  methods: {
    three: {
      lang: "ts",
      notes: "実物の場面を組み、絵は時間 t と比較の on だけで決める。位相は t / 6 の小数部で、ループの頭と尻が一致する。off は「手首の近く一箇所で潰れる」、on は「前腕全体へなだらかに分散」。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "手首の回転最大 150° を、on では前腕全体へ段階的に、off では手首近くへ集中させて潰す最小形。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
