/* 水面の波紋(広がって消える輪) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/water-ripple-rings.glsl|.hlsl・houdini/water-ripple-rings/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では 3 か所から輪が広がって薄くなり、重なった所で明るさが足し合わされる。off では平らな円盤になり、水面の動きが止まる。輪が広がるほど弱くなるため、中心の近くが一番明るい。",
  caution: "輪の幅が狭すぎると、頂点の間隔より細くなって高さが拾えなくなる。ここでは頂点間隔が 3.5/128 ≈ 0.027m なので、輪の幅 0.045m なら高さも拾える。明るさと高さに同じ強さを使うと光と形が一致する。中心を増やしすぎると模様になって波紋に見えなくなる。",
  tips: [
    "輪の強さは exp(-((d-r)/幅)²) のガウス型にすると、縁が滑らかになる",
    "広がるほど (1-位相) で弱めると、消える瞬間が目立たない",
    "周期をループ秒数の約数(ここでは 3s)にし、中心ごとに位相をずらす",
    "明るさと高さに同じ値を使うと、光と形が一致して水らしくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "128 × 128 分割の板を水盤の上に置く。波紋の式は頂点で高さ、フラグメントで明るさに使う。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uOn = 0 で波紋の強さが 0 になる(比較の off)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を定数バッファと頂点/ピクセルシェーダーで書いたもの。霧は除いている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid(ZX 面・3.5 × 3.5・101 × 101)を置く",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで phase・amp を出す(amp 0.02)",
        "点の高さと Cd が波紋の輪になる",
      ],
      notes: "build.py はノードを組んで cook し、属性と値の範囲を assert で確かめる作りになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
