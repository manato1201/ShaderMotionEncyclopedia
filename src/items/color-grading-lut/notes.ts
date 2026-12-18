/* カラーグレーディング(LUT) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/color-grading-lut.glsl|.hlsl・houdini/color-grading-lut/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板の中の果物と花の色、布や本の影を見る。on では暗い所が青緑に寄り、明るい所が暖かくなって、映画のような色調になる。off は素の色で、影が灰色に近い。",
  caution: "表の刻みが粗いと、なめらかな空などに段差(バンディング)が出る。表は表示色で作るので、トーンマッピングの後に掛けるのが前提になる。強い表は肌の色などを崩しやすい。",
  tips: [
    "16×16×16 の表を 256×16 の絵に並べ、青の値で 2 枚の断面を補間して引く",
    "このデモの表は、影を青緑(0.02,0.10,0.12)へ寄せ、明部へ暖色を足し、彩度を 1.18 倍して焼いている",
    "amount で元の色と混ぜると、表の効きを弱められる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな舞台を 512 × 320 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を枠に吊る。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右でも同じ時刻の絵になる。16×16×16 の表を DataTexture(256×16)として作り、表示色で引く。表の生成式も three.ts に書いてある。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。表示色へ直してから表を引き、線形へ戻す。uOn = 0 で元の絵。",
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
      notes: "verify:hlsl と verify:houdini で確認した。表のテクスチャではなく焼き付け前の式を Cd に適用する点が GLSL と違う。build.py は模様の格子にこのコードを掛け、結果の性質を assert で確かめる想定。",
      verified: true,
    },
  },
};
export default notes;
