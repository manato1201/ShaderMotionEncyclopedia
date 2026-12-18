/* ハレーション(明部の赤い暈) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/halation-film-scatter.glsl|.hlsl・houdini/halation-film-scatter/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "暈が明部の近傍に限られ、色が赤橙に偏ること。暗部には影響しない点を見る。",
  caution: "デジタル撮影では本来起きない現象である。色の偏りを外すとただのブルームになる。",
  tips: ["赤い暈が特徴", "明部の近傍に限られる"],
  methods: {
    three: {
      lang: "ts",
      notes: "街灯の明部へ赤橙の放射グラデーションを加算合成で重ねる。色の偏りを外すとただのブルームになる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で街灯の明部へ赤橙色の暈を指数減衰で加算し、白い小さな光だけの場合と比べる最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で街灯の明部へ赤橙色の暈を指数減衰で加算し、白い小さな光だけの場合と比べるCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
