/* 押した瞬間の反応(即時フィードバック) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/immediate-feedback-latency.glsl|.hlsl・houdini/immediate-feedback-latency/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "押した瞬間にボタンが沈み波紋と進行バーが出るか。完了チェックは後段で別に出ることを見る。",
  caution: "受理の反応を完了と誤認させる表現は、失敗したときに不信を生む。反応だけ速くても処理自体の遅さは隠せない。",
  tips: ["受理・進行・完了の三段階を分ける", "失敗時も同じ速さで知らせる"],
  methods: {
    three: {
      lang: "ts",
      notes: "押下・処理中・完了・リセットの時間割でボタンの沈み、波紋、進行バー、チェックを駆動する。off は完了まで無反応。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "送信ボタンの押下直後の受理反応と、処理中の進捗、完了通知を時刻で分けて描く。off は完了まで無反応。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・process_sec を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
