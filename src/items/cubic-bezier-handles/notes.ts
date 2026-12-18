/* ベジェイージングの速度変化 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/cubic-bezier-handles.glsl|.hlsl・houdini/cubic-bezier-handles/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "ボールの残像の間隔を見る。onでは両端で残像が詰まり、真ん中で間隔が広がる。offでは間隔がどこでも同じで、端で急に止まって見える。",
  caution: "ハンドルが長すぎると行き過ぎや鋭い折り返しになる。制御点自体は通常は曲線上にない。",
  tips: ["出のハンドルと入りのハンドルを別々に詰めると緩急が作れる", "残像や等間隔コマで速度の分布を確かめる"],
  methods: {
    three: {
      lang: "ts",
      notes: "ボールの位置を3次ベジェのイージングで決め、等時間間隔の残像を置いて速度の分布を見せる。offは線形で残像の間隔が一定になる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "cubic-bezier(0.42,0,0.18,1) を二分法で解いてボールの往復位置を決め、残像 9 個で速度分布を見せる最小形。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
