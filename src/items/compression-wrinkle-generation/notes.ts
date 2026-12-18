/* 圧縮方向からの皺生成 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/compression-wrinkle-generation.glsl|.hlsl・houdini/compression-wrinkle-generation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "肘を曲げるほど内側の皺が深くなり、伸ばすと消える点を見る。皺の稜線が圧縮方向と直交する向きに並ぶことも確認する。",
  caution: "圧縮の推定が不安定だと皺の向きがちらつく。",
  tips: ["引張側では皺が消え、圧縮側だけに現れる", "法線マップで表現すると形状を増やさずに済む"],
  methods: {
    three: {
      lang: "ts",
      notes: "肘の曲げ角に比例して内側の皺リングを深くする圧縮皺の最小実装。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "曲げで内側に生じる圧縮ひずみに比例して、圧縮方向と直交する皺の振幅を出す芯。曲げ角が大きいほど深く寄る。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・amount を出し、time にキーを打つ",
        "Cd が色、value が芯の量になる。on を 0 にすると比較の off になる",
      ],
      notes: "グリッドの各点をuvとして同じ芯の計算を評価し、Cdに色、valueに芯の量、変位を点位置へ書く。on=0が比較のoff。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
