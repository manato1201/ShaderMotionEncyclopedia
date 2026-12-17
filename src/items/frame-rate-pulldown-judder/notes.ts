/* フレームレート変換とジャダー — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/frame-rate-pulldown-judder.glsl|.hlsl・houdini/frame-rate-pulldown-judder/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "進む量が均等でも保持の長さが違う所を見る。速い横移動で震えが目立つ点も確認する。",
  caution: "変換比率によっては避けられない震えが残る。中間生成で和らげても推定の誤差が入る。",
  tips: ["素材と表示の間隔をそろえる", "等速の横移動で確認する"],
  methods: {
    three: {
      lang: "ts",
      notes: "棒の列を時間 t と比較の on だけで決める。位相は t / 8 の小数部で、係数は整数周期(2)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "縞の計算を位相で進める。freq 3・cycles 2・amp 0.45 がデモとそろう。",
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
      notes: "グリッドの各点に縞の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
