/* スローモーション（水滴の跳ね返り） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/slow-motion-time-scale.glsl|.hlsl・houdini/slow-motion-time-scale/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "水滴が落ちて王冠のような水しぶきが立ち、中央の水柱が球を持ち上げる途中経過を見る。",
  caution: "素材の時間解像度が不足すると動きが粗くなる。補間で滑らかにする。",
  tips: ["時間倍率を下げ、音は別に設計する", "速い所だけ倍率を変えるスピードランプ"],
  methods: {
    three: {
      lang: "ts",
      notes: "実物の場面を組み、絵は時間 t と比較の on だけで決める。位相は t / 5 の小数部で、ループの頭と尻が一致する。off は「実時間で一瞬に過ぎる」、on は「引き伸ばされて途中が見える」。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で実時間約0.12秒の水滴の跳ね返りを約1/20の時間倍率で引き伸ばし、水柱が最大0.85mまで育つ途中を見せる最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で実時間約0.12秒の水滴の跳ね返りを約1/20の時間倍率で引き伸ばし、水柱が最大0.85mまで育つ途中を見せるCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
