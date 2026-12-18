/* 色反転(ネガ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/invert-negative.glsl|.hlsl・houdini/invert-negative/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板の中の静物の明暗を見る。on では暗い布や影が明るく、白い皿やろうそくが暗くなり、花や果物の色も補色へ変わる。中間の灰色のマグだけはほとんど変わらない。off と比べると明暗の並びが逆なことが分かる。",
  caution: "線形 HDR のまま 1 から引くと、明るい所が負になって破綻する。表示色に直してから引くのが前提。amount の途中では灰色に寄るので、遷移に使うときはその濁りを計算に入れる。",
  tips: [
    "出力 = mix(色, 1 − 色, amount)。amount 1.0 がこのデモの値",
    "中間の 0.5 は反転しても 0.5 のまま",
    "表示色で引くので、トーンマッピングの後に置く",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな舞台を 512 × 320 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を枠に吊る。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右でも同じ時刻の絵になる。表示色へ直してから引き、線形へ戻す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。表示色で 1 から引く。uOn = 0 で元の絵。",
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
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 81・Columns 81)",
        "Attribute Wrangle(Points)で模様の色 Cd を作る(確かめ用の模様は build.py の PATTERN)",
        "もう 1 つ Attribute Wrangle(Points)を置き、模様のノードをつないで、このコードを貼る",
        "「スペアパラメータを作る」ボタンで amount を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は模様の格子にこのコードを掛け、結果の性質を assert で確かめる想定。",
      verified: true,
    },
  },
};
export default notes;
