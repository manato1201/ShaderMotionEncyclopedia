/* CRTエフェクト — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/crt-effect.glsl|.hlsl・houdini/crt-effect/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on ではゲーム画面に走査線と RGB 縞が乗り、隅が暗く湾曲して、明るい帯がゆっくり流れる。off では同じ画面が平らできれいに映る。文字や輪郭のにじみがブラウン管らしさを作る。",
  caution: "走査線を濃くしすぎると画面が読めなくなる。明るい部分ほど線が薄くなる(ビームの太さ)ようにすると本物に近い。湾曲は隅の黒みとセットで効く。",
  tips: [
    "走査線は明るさで薄くする。暗部だけ線が見えるのが実機の見え方",
    "RGB 縞は画面の画素より細かくならない範囲で入れる",
    "湾曲(バレル歪曲)+隅の暗さでガラスの厚みが出る",
    "ロールバーやちらつきは控えめに。強いと目が疲れる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "テレビの画面板に ShaderMaterial を貼り、ゲーム画面も同じシェーダーで描く。uOn=0 で素の画面になる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。湾曲した座標で画面を描き、走査線・RGB 縞・ビネット・ロールバーを重ねる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。 dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid(XY 面・2 × 2・33 × 33)を置く(画面の面)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・amount・on を出す",
        "Cd が画面の色、f@value が走査線の明暗になる",
      ],
      notes: "グリッドの各点で走査線と湾曲の値を計算し、Cd に画面色、value に走査線の明暗を書く。on=0 で明暗が消える。",
      verified: true,
    },
  },
};
export default notes;
