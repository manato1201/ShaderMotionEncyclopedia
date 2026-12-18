/* 慣性スクロールとスナップ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/momentum-snap-settling.glsl|.hlsl・houdini/momentum-snap-settling/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "滑る速度が落ちてから吸着へ寄ること。off ではカードが枠からずれたまま止まる。",
  caution: "吸着が強すぎると狙った位置に止められない。刻みが細かいと吸着の意味が薄れる。",
  tips: ["吸着は止まる直前だけ強くする", "刻みは内容の単位と一致させる"],
  methods: {
    three: {
      lang: "ts",
      notes: "指数減衰でスクロール量を求め、速度が落ちた後に最も近い刻みへ寄せる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で初速4.6・摩擦1.9/sの指数減衰で滑り、止まる直前に刻み1.72の中心へ吸着させる最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で初速4.6・摩擦1.9/sの指数減衰で滑り、止まる直前に刻み1.72の中心へ吸着させるCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
