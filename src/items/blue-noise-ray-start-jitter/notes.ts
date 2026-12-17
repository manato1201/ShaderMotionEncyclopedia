/* ブルーノイズによるレイ開始位置のずらし — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/blue-noise-ray-start-jitter.glsl|.hlsl・houdini/blue-noise-ray-start-jitter/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "層状の段差が消えたかを見る。ノイズの粒が細かく目立ちにくいことも確認する。",
  caution: "ずらしだけではノイズが残り、時間蓄積やフィルタとの併用が前提になる。フレームごとにずらしを変えなければ、時間平均でも粒状感は消えない。",
  tips: ["時間蓄積と組み合わせる", "青色ノイズの細かさを使う"],
  methods: {
    three: {
      lang: "ts",
      notes: "点群を時間 t と比較の on だけで決める。位相は t / 8 の小数部で、係数は整数周期(2)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "勾配の計算を位相で進める。freq 14・cycles 2・amp 0.36 がデモとそろう。",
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
      notes: "グリッドの各点に勾配の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
