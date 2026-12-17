/* ちらつき融合と残像の持続 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/flicker-fusion-threshold.glsl|.hlsl・houdini/flicker-fusion-threshold/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "点滅の速さで明滅が消える境目を見る。明るいほど境目が速い側へ移る点も確認する。",
  caution: "境目は明るさや個人差で変わる。融合しても動きの滑らかさとは別の問題である。",
  tips: ["明るさに合わせて点滅を速くする", "視野の端でのちらつきを確認する"],
  methods: {
    three: {
      lang: "ts",
      notes: "放射の開閉を時間 t と比較の on だけで決める。位相は t / 5 の小数部で、係数は整数周期(1)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "放射の計算を位相で進める。freq 12・cycles 1・amp 0.22 がデモとそろう。",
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
      notes: "グリッドの各点に放射の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
