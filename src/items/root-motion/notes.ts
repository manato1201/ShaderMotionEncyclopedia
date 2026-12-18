/* ルートモーション — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/root-motion.glsl|.hlsl・houdini/root-motion/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "足が地面に着いた間はその場所に止まり、体だけが前に進む。歩幅と移動量が合っているので、氷の上を歩くような滑りがない。",
  caution:
    "移動速度と歩幅×周期がずれると足滑りになる。速度は歩幅÷周期から決め、別々に調整しない。",
  tips: [
    "速度=歩幅÷周期で決めると足が滑らない",
    "接地中の足はワールドで静止させる",
    "腰の上下動は歩行周期の2倍の速さで入れる",
    "off のその場歩きと比べると移動の役割が分かる",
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
