/* 太陽の周りの氷晶ハロ(22度環) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ice-crystal-halo-22.glsl|.hlsl・houdini/ice-crystal-halo-22/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "環の内側が赤く外側が青いこと、環の半径がほぼ一定なことを見る。環の内側が少し暗いのも最小偏角の特徴。",
  caution: "氷晶の向きがそろうと幻日など別の現象になる。環の半径は屈折率でほぼ決まる。",
  tips: ["内側を赤くする", "半径を一定に保つ"],
  methods: {
    three: {
      lang: "ts",
      notes: "冬の空の板に太陽と薄雲を描き、半径一定の環を色の順序付きで重ねる。手前に雪の丘と松と人影を置く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "太陽から半径一定の環を描き、内側を赤・外側を青に色分けする 22 度ハロの最小形。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
