/* 火花の粒子(跳ねてちらつく) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/particle-sparks.glsl|.hlsl・houdini/particle-sparks/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では火花が台の天面で跳ねて横へ散り、明るさが細かくちらつく。off では台をすり抜けて沈み、明るさも滑らかに落ちるので、ただの光る粒に見える。生まれた直後が一番明るい点も火花の手がかりになる。",
  caution: "跳ね返りを 1 回の折り返しで近似すると、2 回目以降の跳ねは再現できない。長く転がる火花が要るなら積分する作りにする。ちらつきが速すぎると画面全体がざわつくので、明るさの振幅は半分程度に抑える。",
  tips: [
    "跳ね返りは y を床で折り返して 0.45 倍にすると、積分なしで 1 回分が作れる",
    "色は黄から赤へ、明るさは年齢で落とす。冷めていく順序が読める",
    "ちらつきは時刻を 24Hz に量子化したハッシュで作ると、決定的なまま不規則になる",
    "初速の向きは上向き成分に偏らせる。全方向に散らすと爆発に見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな多面体を InstancedMesh で 700 個描く。跳ね返りとちらつきは頂点シェーダーの閉じた式。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uOn = 0 で跳ね返りとちらつきが止まる(比較の off)。",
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
        "Grid(ZX 面・4 × 4・61 × 61)を置く(点が火花の種になる)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで phase・gravity を出す(gravity 3.6)",
        "f@value が跳ね返り後の高さ、Cd が冷めていく色になる",
      ],
      notes: "build.py はノードを組んで cook し、属性と値の範囲を assert で確かめる作りになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
