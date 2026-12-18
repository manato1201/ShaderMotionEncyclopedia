/* デブリ飛散 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/debris-scatter.glsl|.hlsl・houdini/debris-scatter/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "壁の破片が中心から放射状に飛び、破片ごとに速さが違い、回転しながら落ちて地面で跳ね、転がって止まる。粉塵が遅れて広がる。崩れるだけの壁は真下に積み重なる。",
  caution:
    "全部の破片が同じ速さだと花火のように見える。大きさと速さと回転にばらつきを持たせ、重い破片は遠くまで、軽い破片は舞って遅く落ちるようにする。",
  tips: [
    "初速は中心からの向きに、大きさで重み付けしてばらつかせる",
    "回転は破片ごとに軸と速さを変えると、散らばりが自然になる",
    "跳ね返りは反発係数で減衰させ、転がりで止める",
    "粉塵は破片より遅く広げて薄くすると、衝撃の余韻が出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "debrisState(i, t, on)が破片ごとの位置・回転・速さを返す。on では放射状に飛び、off ではその場で崩れ落ちる。跳ね返りは反発係数 0.42 で減衰する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "同じ計算を板の上で再現する例(デモ本体は three.ts の関数で実物を動かす)。壁の破片が放射状に飛んで落ち、粉塵が広がる様子を点の集まりで描く。 on = 0 では「その場で崩れ落ちる壁」になる。",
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
        "「スペアパラメータを作る」ボタンで time・loop・on・blast_power・gravity_scale を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点に Cd(絵の色)と effect(on/off の色の差の大きさ)を書く。on を 0 にすると「その場で崩れ落ちる壁」になる。",
      verified: true,
    },
  },
};
export default notes;
