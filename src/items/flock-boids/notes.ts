/* 群れの鳥(向きをそろえて回る) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/flock-boids.glsl|.hlsl・houdini/flock-boids/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では全員が進路の接線を向き、群れの塊として曲がっていく。off では同じ中心を回っていても向きが固定され、散らばった粒の集まりに見える。向きの一致が群れらしさの最大の手がかりになる。",
  caution: "ここでは各鳥のずれが固定で、互いに避け合う計算はしていない。近くで見ると重なりや急な向き変更が目立つ。本物のボイドが要る場合は、近傍との分離・整列・結合を積分する作りにする。",
  tips: [
    "向きは進路の微分(接線)から取る。位置より向きの一致が群れらしく見せる",
    "ずれは縦を浅くすると、平らな群れの層になる",
    "上下動の位相を散らすと羽ばたきの代わりになり、塊が生きて見える",
    "差し色は少数(ここでは 18%)にだけ混ぜると、群れの中の目印になる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "円錐を InstancedMesh で 180 羽描く。進路と向きは頂点シェーダーの閉じた式で、近傍計算はしていない。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uOn = 0 で広がりが 1.5 倍、向きが固定になる(比較の off)。",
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
        "Grid(ZX 面・4 × 4・61 × 61)を置く(点が鳥の種になる)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで phase・spread を出す(spread 0.55)",
        "v@v が進む向き、orient で鳥の向きが決まる",
      ],
      notes: "build.py はノードを組んで cook し、属性と値の範囲を assert で確かめる作りになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
