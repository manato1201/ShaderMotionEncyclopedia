/* タイムラプス(間欠撮影による圧縮) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/timelapse-interval-compression.glsl|.hlsl・houdini/timelapse-interval-compression/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "太陽の移動、窓の灯り、雲と車の流れが一続きの動きになる点を見る。",
  caution: "間隔より速い現象は記録されず消える。明るさの変化がちらつきになることがある。",
  tips: ["変化の速さに間隔を合わせる", "明るさの変化を抑える"],
  methods: {
    three: {
      lang: "ts",
      notes: "撮影間隔30秒・圧縮率10800倍の時刻変換と太陽位置の芯(dayState)。デモの街はdemo.tsが組む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で撮影間隔30秒・圧縮率10800倍で、太陽・空の色・窓の灯り・時計の針が1日分進む。offは実時間最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で撮影間隔30秒・圧縮率10800倍で、太陽・空の色・窓の灯り・時計の針が1日分進む。offは実時間Cdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
