/* 渦の粒子(回りながら吸い上がる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/vortex-particles.glsl|.hlsl・houdini/vortex-particles/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では粒が回りながら内側へ絞られ、上ほど細い漏斗の柱になる。off では回らずに上がるだけの筒になり、渦の吸い込みが消える。下で広く上で細い形が、渦の強さの手がかりになる。",
  caution: "回転角を年齢だけで決めると、全粒が同じ角速度で回る剛体回転に見える。半径で角速度を変えると渦らしくなるが、ループの継ぎ目で位置が跳ぶ。粒が中心に集まりすぎると柱が潰れるので、最小半径を残す。",
  tips: [
    "半径を年齢で絞ると漏斗の形になる。最小半径は 0 にしない",
    "回転は寿命の間に 2 周前後が読みやすい。速すぎると円筒に見える",
    "粒の大きさを年齢で細めると、柱の上端の切り口が目立たない",
    "色を下から上へ変えると、吸い上がる向きが色でも読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな多面体を InstancedMesh で 1500 個描く。回転と半径は頂点シェーダーの閉じた式。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uOn = 0 で回転と絞りが止まる(比較の off)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ位置の計算を定数バッファと頂点/ピクセルシェーダーで書いたもの(粒の形の描き方は最小形)。霧は除いている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid(ZX 面・4 × 4・61 × 61)を置く(点が粒の種になる)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで phase・spin を出す(spin 1)",
        "f@value が中心からの半径、点が渦の柱の上に並ぶ",
      ],
      notes: "build.py はノードを組んで cook し、属性と値の範囲を assert で確かめる作りになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
