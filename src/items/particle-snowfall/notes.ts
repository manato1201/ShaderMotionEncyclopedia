/* 雪の粒子(揺れながらゆっくり落ちる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/particle-snowfall.glsl|.hlsl・houdini/particle-snowfall/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では粒が左右に揺れながら落ち、奥と手前で揺れ方が違うため層の厚みが見える。off では全部が真下に落ち、雨と雪の区別がつかなくなる。落下の遅さ(2.7m を 4 秒)も雪らしさの要素になる。",
  caution: "揺れの位相をそろえると全粒が一緒に踊って見える。位相と振幅は粒ごとに散らし、落下速度も少し変える。粒が大きすぎると綿のように見えるので、遠景では小さく明るくする。",
  tips: [
    "揺れは寿命の間に整数周(ここでは 2 周)させると、頭と尻がつながる",
    "x と z で揺れの周波数を変えると、円ではなく不規則な舞いになる",
    "落下速度は雨の 1/4 程度にすると、同じ密度でも雪に見える",
    "色は白一色にせず、わずかに青を混ぜると影の側の雪らしくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな多面体を InstancedMesh で 1200 個描く。揺れは頂点シェーダーの正弦波で、状態を持たない。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uOn = 0 で揺れの振幅が 0 になる(比較の off)。",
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
        "Grid(ZX 面・4 × 4・61 × 61)を置く(点が雪片の種になる)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで phase・sway を出す(sway 1)",
        "f@value が横の揺れ量、点の位置が落ちる雪片になる",
      ],
      notes: "build.py はノードを組んで cook し、属性と値の範囲を assert で確かめる作りになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
