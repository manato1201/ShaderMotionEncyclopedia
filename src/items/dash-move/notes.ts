/* ダッシュ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/dash-move.glsl|.hlsl・houdini/dash-move/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "構えで一度沈んでから、体を前に倒し込んで加速する。最高速度では前傾が深く、腕振りと脚の回転が速い。速度線と土煙は加速の間だけ強く出て、速さの変化を目に見える形にする。",
  caution:
    "最初から最高速度で走らせるとダッシュに見えない。構え(アンティシペーション)と加速の区間があって初めて「弾けた」感じが出る。前傾は加速中が最大で、等速では少し戻すと自然になる。",
  tips: [
    "構え→加速→疾走→減速の速度カーブを先に決め、姿勢は速度に従わせる",
    "前傾角は速度に比例させると、加速と減速が体で読める",
    "速度線と土煙は加速の区間に寄せて出す",
    "脚の回転は移動距離から求めると、地面との滑りが出ない",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "速度カーブと前傾・脚の回転を時刻 t の関数として計算する。移動距離は速度の数値積分で求め、地面の縞と脚の回転をそろえる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "速度線の粒子を頂点シェーダーで流す例(インスタンス描画)。速度カーブは Three.js 版と同じ区分関数。デモ本体は Three.js 側で同じ計算をする。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "速度線の粒子を頂点シェーダーで流す例(SV_InstanceID で粒子を区別する)。GLSL 版と同じ計算。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 6 × 2、Rows 5・Columns 8 にする(40 点 = 速度線)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・top_speed を出し、time にキーを打つ",
        "各点が速度線の中心になるので、Copy to Points で細長い箱を置くと速度線になる",
      ],
      notes: "グリッドの各点を速度線として流し、P(位置)と Cd(線の色)、amount(ジョグからの速度の上乗せ)を書く。effect_on を 0 にすると通常のジョグの速さになる。",
      verified: true,
    },
  },
};
export default notes;
