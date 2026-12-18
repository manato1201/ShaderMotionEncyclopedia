/* 頂点アニメーション — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/vertex-animation-texture.glsl|.hlsl・houdini/vertex-animation-texture/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "旗は付け根では静かで、先端ほど大きく波打つ。動きはテクスチャに焼かれているので、再生側は時刻からフレーム番号を求めて読むだけ。フレーム間を補間するので、32 フレームでも滑らかに見える。",
  caution:
    "焼き込みのフレーム数が少ないと、補間しても動きの速い部分が鈍る。頂点数が多いモデルではテクスチャが横に長くなるので、頂点番号の並びとテクスチャの上限に注意する。法線も一緒に焼かないと陰影が付いてこない。",
  tips: [
    "テクスチャの横=頂点、縦=フレームと決めると読み取りが単純になる",
    "フレーム間を線形補間すると少ないフレーム数でも滑らかになる",
    "陰影用の明るさや法線も同じテクスチャに焼き込む",
    "群衆や破壊など、同じ動きを大量に再生する場面で効く",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "旗の波打ちを 375 頂点 × 32 フレームのデータテクスチャに焼き、GLSL タブの頂点シェーダーで読んで再生する。uOn を 0 にすると焼き込みを使わず平らな旗になる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。頂点シェーダーが uv から頂点番号を求め、時刻からフレーム番号を求めてテクスチャを 2 フレーム分読み、補間して位置と陰影を決める。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "同じ再生を HLSL で書いたもの。Texture2D の Load で頂点番号とフレーム番号のテクセルを直接読む。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 2.4 × 1.4、Rows 15・Columns 25 にする(375 点 = 旗の頂点)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・amplitude を出し、time にキーを打つ",
        "この変形をフレームごとに書き出して並べると、VAT テクスチャの元データになる",
      ],
      notes: "グリッドの各点を旗の波打ちで変形し、P(位置)と Cd(陰影の明るさ)、amount(変位の大きさ)を書く。effect_on を 0 にすると平らな板に戻る。焼き込み前の変形そのもの。",
      verified: true,
    },
  },
};
export default notes;
