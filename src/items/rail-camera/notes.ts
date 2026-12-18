/* レールカメラ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/rail-camera.glsl|.hlsl・houdini/rail-camera/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "俯瞰で弧を描くレールと枕木、その上を進むドリー台車の撮影カメラ、橙色の残像が示す移動方向、レンズから人物へ張る視野コーンを見る。台車は人物を見続けながら回り込み、半径が縮んで寄っていく。offでは台車が始点で止まり残像も消える。",
  caution:
    "軌道の速さが一定だと機械的に見える。始点と終点で緩め、注視点は被写体に固定する。",
  tips: [
    "軌道はベジェ曲線で滑らかに決める",
    "速さに緩急を付けると映画らしくなる",
    "注視点を固定すると被写体が画面に残る",
    "往復させると8秒ループの継ぎ目が出ない",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "railState(t, on) が半径 5.2→3.4・角度 −35°→35° の円弧上のカメラ位置を easeInOut の往復で返す。デモは視点を俯瞰で固定し、同じ円弧のレール上にドリー台車の撮影カメラと残像、視野コーンを置いて軌道を見せる(近似: 視点自体はレール上を移動しない。台車の平面位置は railState の位置そのもの)。off は始点で固定。",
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
