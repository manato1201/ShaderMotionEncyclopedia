/* 投げてキャッチ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/throw-catch.glsl|.hlsl・houdini/throw-catch/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "ボールが弧を描いて飛び、相手の手に吸い込まれるように止まる。投げる側は腕を大きく振り、受ける側は少し沈んで勢いを吸収する。",
  caution:
    "ボールが等速で直線を飛ぶと浮いて見える。放物線で頂点付近を遅くし、受ける手はボールに合わせて動かす。",
  tips: [
    "飛行は放物線。頂点で縦速度が0になる",
    "放す直前に腕を最速にすると勢いが出る",
    "受け止めで体を少し沈めると重さが伝わる",
    "往復を対称にすると4秒ループがきれいにつながる",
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
      notes: "グリッドの各点に Cd(見た目の色)と fx(効果の強さ)を書く。on を 0 にすると比較の off の状態になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
