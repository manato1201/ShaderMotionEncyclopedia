/* ジャンプカットで時間を跳ばす — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/jump-cut-discontinuity.glsl|.hlsl・houdini/jump-cut-discontinuity/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "構図が変わらないのに位置だけが跳ぶ配置を思い浮かべて見る。跳ぶ量が小さいほど編集ミスのような違和感が強まる点も比べる。",
  caution: "意図しないジャンプカットは編集ミスに見える。跳び幅が大きすぎると通常のカットと区別がつかない。",
  tips: ["構図をそろえて跳ばす", "跳び幅で効果を調整する"],
  methods: {
    three: {
      lang: "ts",
      notes: "棒の列を時間 t と比較の on だけで決める。位相は t / 4 の小数部で、係数は整数周期(4)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "市松の計算を位相で進める。freq 7・cycles 4・amp 0.24 がデモとそろう。",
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
      notes: "グリッドの各点に市松の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
