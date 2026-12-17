/* オプティカルフローによるフレーム補間 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/frame-interpolation-optical-flow.glsl|.hlsl・houdini/frame-interpolation-optical-flow/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "道を進む物体として、軌跡の中点に中間の絵が補われる想定で見る。隠れたり現れたりする部分で破綻する点も確認する。",
  caution: "遮蔽の前後では推定が外れて歪む。速い動きや回転は苦手である。",
  tips: ["動きを推定して写像する", "遮蔽部が弱点"],
  methods: {
    three: {
      lang: "ts",
      notes: "道の移動を時間 t と比較の on だけで決める。位相は t / 6 の小数部で、係数は整数周期(4)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "点の格子の計算を位相で進める。freq 8・cycles 4・amp 0.47 がデモとそろう。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・freq・cycles・amp を出し、time にキーを打つ",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと模様が光る",
      ],
      notes: "グリッドの各点に点の格子の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
