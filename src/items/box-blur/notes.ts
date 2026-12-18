/* ボックスぼかし(均等な平均) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/box-blur.glsl|.hlsl・houdini/box-blur/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板の中のろうそくの炎と、布の縞・皿の同心円を見る。on では炎のにじみが四角っぽく広がり、細い縞は均一な灰色に近づく。花瓶や果物の大きな形は残るが、縁の落ち方が急で、平均する範囲の端が感じられる。",
  caution: "半径を大きくすると四角い形が目立ち、斜めの縁が階段状に残る。2 回重ねると三角型、3 回で釣鐘型に近づくが、その分ぼけも強くなる。端の画素では読む範囲が絵の外へ出る扱いを決めておく。",
  tips: [
    "半径 4 px なら 9×9=81 点。横と縦の移動平均に分けると点数が大きく減る",
    "ボックスを 3 回重ねるとガウスに近い重みになる(中心ほど重くなる)",
    "積分画像を使うと半径によらず一定の手間で平均できる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな舞台を 320 × 200 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を枠に吊る。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右でも同じ時刻の絵になる。線形 HDR のまま平均する。半径 4 px で 9×9 点を読む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。四角い範囲の均等平均。uOn = 0 で元の絵。",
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
        "「スペアパラメータを作る」ボタンで radius・step・amount を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は模様の格子にこのコードを掛け、結果の性質を assert で確かめる想定。",
      verified: true,
    },
  },
};
export default notes;
