/* ファストモーション — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/fast-motion.glsl|.hlsl・houdini/fast-motion/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "走り手の脚と腕が速く回り、時計の針も同じ倍率で進み、背景の柱が速く流れる。薄い残像が体の後ろに尾を引く。通常の速さでは同じ動きがゆったり進む。",
  caution:
    "一部の要素だけ速くすると、ただ慌ただしい動きになる。時計・景色・体の動きの倍率をそろえると「時間そのものが速い」と伝わる。残像は薄く、速度感の補助に留める。",
  tips: [
    "倍率は1つの値で管理し、全部の要素に同じ倍率を掛ける",
    "時計のような時間の目印を置くと、倍率が目で分かる",
    "残像は前の姿勢を薄く重ねると、速さの尾引きになる",
    "ループの中で回転数が整数になる倍率を選ぶと継ぎ目が出ない",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "fastMotionState(t, on)が倍率・歩行の位相・時計の角度・景色の流れを返す。on では全部の要素に同じ倍率が掛かり、off では通常の速さになる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "同じ計算を板の上で再現する例(デモ本体は three.ts の関数で実物を動かす)。走り手と時計と流れる景色が、同じ倍率で速く進む様子を描く。 on = 0 では「通常の速さ」になる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 90・Columns 160 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on・speed_scale・ghost_amt を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点に Cd(絵の色)と effect(on/off の色の差の大きさ)を書く。on を 0 にすると「通常の速さ」になる。",
      verified: true,
    },
  },
};
export default notes;
