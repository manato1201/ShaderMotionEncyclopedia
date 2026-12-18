/* 爆発の火球 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/explosion-fireball.glsl|.hlsl・houdini/explosion-fireball/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "最初に白い閃光が走り、火球は中心が白く縁が橙から赤へ冷めながら膨らむ。輪郭はノイズで崩れて炎らしく揺れ、上へ立ち上がる煙は灰色に広がり、地面には衝撃波の輪が走る。",
  caution:
    "球がきれいに膨らむだけだと風船に見える。輪郭をノイズで崩し、中心と縁の温度差、立ち上がる煙、地面の衝撃波をそろえる。閃光は短く、煙は長く残す時間配分が大事。",
  tips: [
    "半径は最初速く後で遅く(ease-out)すると、爆発の勢いが出る",
    "色は温度として扱い、白→黄→橙→赤→灰の順に冷ますと火球らしくなる",
    "輪郭は fbm で半径をずらして崩す。球のまま拡大しない",
    "衝撃波は地面の楕円の輪として走らせると、空気の圧が伝わる感じが出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。調整できるのは 火球の大きさ(uBlastSize)と 煙の濃さ(uSmokeAmt)で、光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。閃光、ノイズで崩れる輪郭の火球(白から赤へ冷める)、立ち上がる煙、地面の衝撃波を時間配分で重ねる。 uOn = 0 では「爆発前の静かな置き場」になる。",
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
        "「スペアパラメータを作る」ボタンで time・loop・on・blast_size・smoke_amt を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点に Cd(絵の色)と effect(on/off の色の差の大きさ)を書く。on を 0 にすると「爆発前の静かな置き場」になる。",
      verified: true,
    },
  },
};
export default notes;
