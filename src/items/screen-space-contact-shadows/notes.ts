/* 接触影(足元の細かい影) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/screen-space-contact-shadows.glsl|.hlsl・houdini/screen-space-contact-shadows/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "人物の足・木箱の底・ボールの接点の影。ボールが跳ねると影は薄く広がる。",
  caution: "画面外の遮蔽物は影を落とせない。辿る距離を伸ばすと誤判定が増える。",
  tips: ["短距離だけ辿る", "シャドウマップの補完"],
  methods: {
    three: {
      lang: "ts",
      notes: "接点ごとに柔らかい影の板を光と反対側へ伸ばして置く。ボールの影は高さで濃さと大きさを変える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で接点から短い距離(range0.35m)だけ辿る接触影を、ボールと木箱の接地部へ解析的に置く近似最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on を出し、time にキーを打つ",
        "Cd に色、value に効果の強さが書かれる",
      ],
      notes: "グリッドの各点で接点から短い距離(range0.35m)だけ辿る接触影を、ボールと木箱の接地部へ解析的に置く近似Cdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
