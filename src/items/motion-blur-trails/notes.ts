/* モーションブラー(動きの尾) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/motion-blur-trails.glsl|.hlsl・houdini/motion-blur-trails/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板の中を左右に走る光る球を見る。on では球の後ろに尾が伸び、折り返しの端で速さが落ちると尾も短くなる。柱や床も同じ向きににじむ(物ごとの速度を使っていないため)。off では球が瞬間の位置にくっきり止まって見える。",
  caution: "画面全体に同じ向きの尾を引くと、止まっている背景まで流れてしまう。本来は物ごとの速度が要る。読む点が少ないと尾が何重もの像に割れる。",
  tips: [
    "読む位置は uv − 速度の向き × length × |速度| × i÷(数−1)。length 0.16・12 点がこのデモの値",
    "速度は前のコマとの位置の差から作るのが基本。ここでは球の速さを式から渡している",
    "尾は線形 HDR で平均すると、明るい球の残像が自然に薄くなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな舞台を 320 × 200 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を枠に吊る。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右でも同じ時刻の絵になる。球の速さ(uVelocity)と向き(uDir)はデモが時刻から計算して渡す。線形 HDR で平均する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。速度の反対向きに読んで平均する。uOn = 0 で元の絵。",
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
        "「スペアパラメータを作る」ボタンで dir・length・samples を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は模様の格子にこのコードを掛け、結果の性質を assert で確かめる想定。",
      verified: true,
    },
  },
};
export default notes;
