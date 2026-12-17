/* 画面空間SSSプロファイルぼかし — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/screen-space-sss-profile-blur.glsl|.hlsl・houdini/screen-space-sss-profile-blur/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "明暗の境目の柔らかさと赤みの広がりを見る。輪郭の外へ色が漏れないかも確認する。",
  caution: "画面外や遮蔽の裏側の情報は使えず、輪郭付近で漏れが出やすい。ぼかし半径は画面上の大きさに依存する。",
  tips: ["深度で混ぜる相手を選ぶ", "プロファイルを色ごとに持つ"],
  methods: {
    three: {
      lang: "ts",
      notes: "球の表面を時間 t と比較の on だけで決める。位相は t / 10 の小数部で、係数は整数周期(1)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "干渉模様の計算を位相で進める。freq 5・cycles 1・amp 0.45 がデモとそろう。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・freq・cycles・amp を出し、time にキーを打つ",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと模様が光る",
      ],
      notes: "グリッドの各点に干渉模様の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
