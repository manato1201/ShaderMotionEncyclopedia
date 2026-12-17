/* 最大化ポアソン・ディスク(被覆の保証) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/poisson-disk-min-distance.glsl|.hlsl・houdini/poisson-disk-min-distance/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "点同士が一定以上近づかないことを見る。追加できる大きな空白も残っていないかを確かめる。",
  caution: "最大化まで進めると候補の棄却が増えて生成が遅くなり、最小距離が大きいほど置ける点は急に減る。",
  tips: ["最小距離は要素の大きさと合わせる", "空白を許す場合は最大化せず途中で止める"],
  methods: {
    three: {
      lang: "ts",
      notes: "点群を時間 t と比較の on だけで決める。位相は t / 6 の小数部で、係数は整数周期(1)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "波の計算を位相で進める。freq 10・cycles 1・amp 0.25 がデモとそろう。",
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
      notes: "グリッドの各点に波の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
