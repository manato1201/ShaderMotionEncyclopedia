/* パリィとガード — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/parry-guard.glsl|.hlsl・houdini/parry-guard/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "敵が剣を振りかぶり、守る側が盾を構える。接触の瞬間に火花が散って敵が大きくのけぞり、守る側は一歩も下がらない。ガードに切り替えると火花はなく、守る側が押し込まれてよろける。",
  caution:
    "パリィは接触の瞬間が読めないと成立しない。予備動作を長く、斬撃を速くして、接触に火花と短い止まりを置く。のけぞりが小さいとただのガードに見える。",
  tips: [
    "予備動作はゆっくり大きく、斬撃は速く。接触の瞬間が際立つ",
    "火花は接触点から放射状に短く散らすと、弾いたことが一目で分かる",
    "弾かれた側は腕ごと後ろへ倒し、守る側は踏みとどまらせる",
    "接触の直後に一瞬止めると、重さと成功感が出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "parryState(t, on)が斬撃の角度・両者の位置・盾の構え・火花の強さを返す。接触は ph 0.50 で、on では敵がのけぞり、off では守る側が押し込まれる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "同じ計算を板の上で再現する例(デモ本体は three.ts の関数で実物を動かす)。剣を振る敵と盾を構える守り手の影絵に、接触の瞬間の火花とのけぞりを重ねる。 on = 0 では「受け止めてよろけるガード」になる。",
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
        "「スペアパラメータを作る」ボタンで time・loop・on・spark_amt・recoil_amt を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点に Cd(絵の色)と effect(on/off の色の差の大きさ)を書く。on を 0 にすると「受け止めてよろけるガード」になる。",
      verified: true,
    },
  },
};
export default notes;
