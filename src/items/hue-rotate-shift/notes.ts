/* 色相回転 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/hue-rotate-shift.glsl|.hlsl・houdini/hue-rotate-shift/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板の中の花と果物の色を見る。on では赤が緑寄り、緑が青寄りへと色が入れ替わるが、明るさの並びは変わらない。皿やろうそくの白は白のまま。off と比べると色だけが回ったことが分かる。",
  caution: "色相の回転は色の輪を均等に回す近似で、強い色は範囲の外へ出て濁ることがある。肌やブランドの色など、意味のある色まで回してしまう点に注意する。",
  tips: [
    "明るさの重み(0.299, 0.587, 0.114)を軸にした回転行列で近似する。shift −120° がこのデモの値",
    "白・灰・黒は軸の上にあるので回しても変わらない",
    "amount で元と混ぜると、色替えの途中経過として使える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな舞台を 512 × 320 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を枠に吊る。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右でも同じ時刻の絵になる。表示色へ直してから回し、線形へ戻す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。回転行列による近似。uOn = 0 で元の絵。",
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
        "「スペアパラメータを作る」ボタンで shift・amount を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は模様の格子にこのコードを掛け、結果の性質を assert で確かめる想定。",
      verified: true,
    },
  },
};
export default notes;
