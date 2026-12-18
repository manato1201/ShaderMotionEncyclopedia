/* 落ち葉の粒子(ひらひらと舞い落ちる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/particle-leaves.glsl|.hlsl・houdini/particle-leaves/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では葉の面が回って光を受けたり影になったりしながら、横へ滑って落ちる。off では水平な板がそのまま沈むので、紙片か板の落下に見える。回転と横揺れの位相がそろうと、滑る向きと面の向きが一致して自然になる。",
  caution: "板が薄いため、真横から見ると消えたように見える瞬間がある。両面描画にして法線の絶対値で明るさを決めると、裏返っても暗転しない。回転が速すぎるとプロペラに見えるので、寿命に 1〜2 周程度に抑える。",
  tips: [
    "回転は寿命の間に整数周させると、ループの頭と尻で向きが一致する",
    "横揺れの位相を回転とそろえると、面が横を向いたときに滑る動きになる",
    "色は暖色の範囲で散らす。寒色まで混ぜると紙吹雪に見える",
    "落下は雪より速く雨より遅くする。2.4m を 4 秒が目安になる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "薄い箱を InstancedMesh で 240 枚描き、両面描画にしている。回転と横揺れは頂点シェーダーの閉じた式。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uOn = 0 で回転と横揺れが止まる(比較の off)。",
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
        "Grid(ZX 面・4 × 4・61 × 61)を置く(点が葉の種になる)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで phase・sway を出す(sway 1)",
        "orient 属性で葉の向き、f@value で横揺れ量が決まる",
      ],
      notes: "build.py はノードを組んで cook し、属性と値の範囲を assert で確かめる作りになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
