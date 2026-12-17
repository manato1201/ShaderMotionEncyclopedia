/* 即時応答と完了通知の分離 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/immediate-feedback-latency.glsl|.hlsl・houdini/immediate-feedback-latency/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "最初の反応が操作直後に出る条件を思い浮かべて見る。完了の知らせが受理と区別できる強さかも確認する。",
  caution: "受理の反応を完了と誤認させる表現は、失敗したときに不信を生む。反応だけ速くても処理自体の遅さは隠せない。",
  tips: ["受理・進行・完了の三段階を分ける", "失敗時も同じ速さで知らせる"],
  methods: {
    three: {
      lang: "ts",
      notes: "放射の開閉を時間 t と比較の on だけで決める。位相は t / 6 の小数部で、係数は整数周期(3)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "格子の計算を位相で進める。freq 5・cycles 3・amp 0.28 がデモとそろう。",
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
      notes: "グリッドの各点に格子の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
