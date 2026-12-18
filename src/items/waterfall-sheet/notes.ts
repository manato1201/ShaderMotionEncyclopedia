/* 滝のシート(流れる縦の筋の幕) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/waterfall-sheet.glsl|.hlsl・houdini/waterfall-sheet/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では縦の筋が下へ流れ続け、上端の曲がりから水面の張り出しまで一続きの落下に見える。off では同じ幕でも筋が止まり、ガラスの板のように見える。左右の端が薄いため、幕の切り口が目立たない。",
  caution: "幕が 1 枚だけだと横から見たときに厚みがなくなる。角度のついた副幕を重ねるか、見る方向を限る。筋の列が細かすぎると遠景でちらつくので、列数は距離に合わせて減らす。",
  tips: [
    "上端と下端を曲げると、岩と水面へのつながりが自然になる",
    "筋は列ごとの乱数で位相をずらす。そろうと縞模様に見える",
    "透明度は筋の明るさと連動させる。明るい所ほど水が濃く見える",
    "下へ広げる(幅を 1.25 倍)と、加速して散る水の感じが出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "48 × 96 分割の板を半透明・両面描画で置く。曲げは頂点、筋はフラグメントで作る。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uOn = 0 で流れの位相が止まる(比較の off)。",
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
        "Grid(ZX 面・1.5 × 2.5・61 × 101)を置く(縦の幕の種になる)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで phase・flow を出す(flow 1)",
        "f@value が筋の明るさ、Cd が水の色になる",
      ],
      notes: "build.py はノードを組んで cook し、属性と値の範囲を assert で確かめる作りになっている。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
