/* 雲海 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/cloud-sea.glsl|.hlsl・houdini/cloud-sea/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では白い雲の海が画面の下半分を埋め、峰の頭だけが浮かぶ。雲の起伏に太陽の明暗が付くので、平らな霧ではなく厚い層に見える。off では同じ峰の下に谷と川が見える。",
  caution: "雲の上面をただの白にすると雪原と区別がつかない。起伏の法線で明暗を付け、遠くほど空の色に溶かすこと。峰の輪郭が雲に沈む境目は柔らかくする。",
  tips: [
    "雲の上面は高さ場として扱い、勾配から法線を作って陰影を付ける",
    "流れは 2 層のノイズを違う速さで動かすと、内部で渦巻く感じになる",
    "峰は雲より手前に描き、裾だけ雲の色でぼかすと沈んで見える",
    "朝の光は暖色、影は青。色温度の差が高度と時刻を伝える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "眺望の板に ShaderMaterial を貼る。空・峰・雲海・谷をすべてフラグメントで描き、uOn=0 で雲を消して谷を見せる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。FBM の高さ場で雲の上面を作り、勾配から法線を取って太陽光で陰影を付ける。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid(XY 面・2 × 2・33 × 33)を置く(眺望の面)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・amount・on を出す",
        "Cd が雲の色、f@value が雲の高さになる",
      ],
      notes: "グリッドの各点で雲の高さ場と陰影を計算し、Cd に雲の色、value に雲の高さを書く。on=0 で高さが 0 になる。",
      verified: true,
    },
  },
};
export default notes;
