/* ノックバック — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/knockback.glsl|.hlsl・houdini/knockback/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "打撃の瞬間に体がのけぞり、足が地面を滑りながら後ろへ移動する。移動は最初が速く、摩擦で急に落ちる。止まった後は姿勢を立て直して歩いて元の位置へ戻るので、ループが途切れない。",
  caution:
    "等速で後ろへ滑らせるとベルトコンベアに乗っているように見える。初速が最大で指数関数的に減衰する形にすること。体ののけぞりは移動より少し遅れて戻すと、重さが残る。",
  tips: [
    "移動量は D×(1−exp(−kt)) の減衰形にすると摩擦らしくなる",
    "のけぞりと腕の振り回しは減衰振動で遅れて戻す",
    "足元の土煙は滑っている間だけ出す",
    "復帰の歩きを入れてループの頭と尻を一致させる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "吹き飛び距離・のけぞり・復帰の歩きを時刻 t の関数として計算する。on/off は吹き飛び距離の有無で切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "足元の土煙の粒子を頂点シェーダーで流す例(インスタンス描画)。吹き飛び距離の減衰関数は Three.js 版と同じ。デモ本体は Three.js 側で同じ計算をする。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "足元の土煙の粒子を頂点シェーダーで流す例(SV_InstanceID で粒子を区別する)。GLSL 版と同じ計算。 dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XZ Plane、Size を 2 × 1、Rows 6・Columns 8 にする(48 点 = 土煙)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・distance を出し、time にキーを打つ",
        "各点が土煙の中心になるので、Copy to Points で小さな球を置くと滑りの土煙になる",
      ],
      notes: "グリッドの各点を土煙として被弾者の足元に置き、P(位置)と Cd(土の色)、amount(吹き飛び距離)を書く。effect_on を 0 にすると被弾者はその場に踏みとどまる。",
      verified: true,
    },
  },
};
export default notes;
