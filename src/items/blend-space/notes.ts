/* ブレンドスペース — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/blend-space.glsl|.hlsl・houdini/blend-space/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "中央の走り手と左右の残像(低速・高速)を見比べる。速度が上がるにつれて歩幅と腕の振りが少しずつ大きくなり、体も前へ傾く。境目で姿勢が跳ばない。切り替え式では速度の境目で急に歩幅が変わる。",
  caution:
    "混ぜる動き同士で足の着地の位相がずれると、足が滑って二重に見える。位相をそろえ、地面の流れと歩幅の速度を合わせるのが大事。混ぜ幅が狭いと切り替え式に近づく。",
  tips: [
    "重みは速度の軸で三角形に配ると、隣同士だけが混ざって破綻しにくい",
    "歩幅・腕の振り・上下動・傾きを同じ重みで補間すると一貫した動きになる",
    "地面の流れを速度の積分に合わせると足滑りが消える",
    "位相は速度で進み方を変え、着地の瞬間をそろえる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "blendSpaceState(t, on)が速度・3つの重み・歩幅・腕の振り・傾き・進んだ距離を返す。on では重みが滑らかに移り、off では速度が段階に量子化されて姿勢が跳ぶ。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "同じ計算を板の上で再現する例(デモ本体は three.ts の関数で実物を動かす)。速度に合わせて歩幅と腕の振りと傾きが増える走り手の影絵と、流れる地面の縞を描く。 on = 0 では「速度で切り替わる動き」になる。",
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
        "「スペアパラメータを作る」ボタンで time・loop・on・max_speed・blend_width を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点に Cd(絵の色)と effect(on/off の色の差の大きさ)を書く。on を 0 にすると「速度で切り替わる動き」になる。",
      verified: true,
    },
  },
};
export default notes;
