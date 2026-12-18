/* 雲海 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/cloud-sea.glsl|.hlsl・houdini/cloud-sea/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では雲の層が画面の下半分を埋め、峰の頭だけが浮かぶ。上面の起伏に太陽の明暗が付くので、平らな霧ではなく厚い層に見える。雲は 12 秒で 20 単位流れ、タイル可能なノイズなので周期で形が閉じる。off では同じ峰の下に谷が見える。",
  caution: "雲の上面をただの白にすると雪原と区別がつかない。起伏の明暗と影側の青で厚みを出し、遠くほど空の色に溶かすこと。歩数が少ないと上面の細部が粗くなる。",
  tips: ["上面の起伏は大きい塊・うねり・縁の削れの 3 段で作る", "流れはタイル可能なノイズで周期を閉じる", "朝の光は暖色、影は青。色温度の差が高度と時刻を伝える"],
  methods: {
    three: {
      lang: "ts",
      notes: "kit/clouds の体積雲を層の形で描く。空・峰・谷も同じシェーダー群で、uOn=0 で雲の密度を 0 にして谷を見せる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で雲海の上面をFBMの高さ場で作り、勾配から法線を取って陰影を付ける最小再現。デモの体積レイマーチングそのものではない。",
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
