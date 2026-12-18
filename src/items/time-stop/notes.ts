/* タイムストップ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/time-stop.glsl|.hlsl・houdini/time-stop/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "球と羽根が落ちる途中で空中で止まり、画面が冷たい色に沈む。数秒後に時間が動き出し、物がそのまま落ちて弾む。",
  caution:
    "止めるだけでは一時停止画面に見える。止まる直前まで速く落とし、再開は同じ速さから続け、色と音の変化で「世界が止まった」と示す。",
  tips: [
    "停止は落下の途中で。頂点で止めると自然な静止と区別できない",
    "停止中は色を冷たくし、人物だけ動かすと主観が伝わる",
    "再開は停止前の速度から続ける",
    "落下→停止→落下→休止で6秒ループにする",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "時刻 t から状態(位置・角度・速さ)を決める関数を置き、デモが人物や物の姿勢へ適用する。on/off で比較の動きを切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "同じ動きを頂点シェーダーで再現する版。uTime から状態を求めて頂点を動かし、uOn=0 が比較の off。",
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
        "「スペアパラメータを作る」ボタンで time・loop・on・intensity を出し、time にキーを打つ",
        "Cd と fx(効果の強さ)が書かれる。レンダーでは Cd を色・発光に回す",
      ],
      notes: "グリッドの各点に Cd(見た目の色)と fx(効果の強さ)を書く。on を 0 にすると比較の off の状態になる。",
      verified: true,
    },
  },
};
export default notes;
