/* モーションキャプチャ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/motion-capture.glsl|.hlsl・houdini/motion-capture/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "白いマーカーの点群が膝上げと腕振りで動き、比較を入れると骨格の線と黒いスーツの体が重なって、点の集まりが人の演技として読めるようになる。周囲のカメラの赤いランプが計測中を示す。",
  caution:
    "マーカーが体に隠れる(オクルージョン)と、その関節の位置が飛ぶ。カメラを増やす、配置を工夫する、欠けた区間を補間で埋める、といった対策が要る。復元した動きはそのままではキャラクターの体型に合わないので、リターゲティングも必要になる。",
  tips: [
    "マーカーは関節の近くに置き、点の並びから骨格を結ぶと動きが読める",
    "点群→骨格→体の順に見せると、計測と復元の違いが伝わる",
    "カメラは演技エリアを囲むように置き、死角をなくすのが基本",
    "復元後はリターゲティングで別の体型のキャラクターへ移す",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "mocapPose(t) が関節15点の位置を返し、デモはマーカー・骨格の線・体のカプセルを同じ位置に置く。比較の off では体と線を隠す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "頂点シェーダーでマーカー15点の位置を同じ式で計算する例。デモでは使わないので、検証は球の列で描く。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を SV_InstanceID を使う形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Line を置き、Points を 15 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on を出し、time にキーを打つ",
        "Copy to Points で小さな球を置くと、マーカーの点群が見える",
      ],
      notes:
        "15 点を関節マーカーとして置く。effect_on を 0 にすると基準姿勢で止まる。",
      verified: true,
    },
  },
};
export default notes;
