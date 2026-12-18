/* エンボス(浮き彫り) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/emboss-filter.glsl|.hlsl・houdini/emboss-filter/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板の中の花瓶と果物、本を見る。on では形が灰色の浮き彫りになり、境目の左上が明るく右下が暗い(光の向きが感じられる)。平らな面は中間の灰色に寄る。off と比べると色は 0.20 だけ残り、凹凸が主役になる。",
  caution: "差を取る方向が固定なので、その方向に平行な縁は弱くしか出ない。強くしすぎると明暗が潰れて、凹凸が逆に見えることもある。",
  tips: [
    "重みは (−2,−1,0 / −1,1,1 / 0,1,2)。中心を引くので、平らな所では 0.5 の灰色になる",
    "出力 = 0.5 + strength × (重み付き合計 − 中心の明るさ)。strength 1.2 がこのデモの値",
    "元の絵を baseMix 0.20 だけ混ぜると、色の手がかりが少し残る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな舞台を 320 × 200 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を枠に吊る。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右でも同じ時刻の絵になる。表示色の明るさで差を取り、結果を線形へ戻す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。斜め方向の重みで差を取る。uOn = 0 で元の絵。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を、全画面の三角形(SV_VertexID から作る)で描く形で書いた。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 161・Columns 161)",
        "Attribute Wrangle(Points)で模様の色 Cd を作る(確かめ用の模様は build.py の PATTERN)",
        "もう 1 つ Attribute Wrangle(Points)を置き、入力 0 と 1 の両方に模様のノードをつないで、このコードを貼る",
        "「スペアパラメータを作る」ボタンで strength・base_mix・step を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は模様の格子にこのコードを掛け、結果の性質を assert で確かめる想定。",
      verified: true,
    },
  },
};
export default notes;
