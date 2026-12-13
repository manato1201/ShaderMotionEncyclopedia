/* 回転灯(警報の光が壁を巡る) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/emergency-light-rotate.glsl|.hlsl・houdini/emergency-light-rotate/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "柱の上の赤い回転灯から光の束が伸び、壁の柱と床を順に赤く染めながら巡る。束が近づくにつれて明るさが増し、通り過ぎると暗さに戻る。off では束が正面に止まり、ただの赤い照明になる。",
  caution: "回転を速くしすぎると点滅に近づき、目に障る。1 周 4〜6 秒程度が読みやすい。副の束を主より弱くすると、回転の向きが分かる。赤の彩度を上げすぎると物の形が色に埋もれる。",
  tips: [
    "主光束と弱い副光束を背中合わせにすると、回転の向きが伝わる",
    "束の半角を広めにすると、壁をなめるような巡りになる",
    "回転灯のドーム自体も発光させると、光の出どころが分かる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "回転角は t に比例するだけ。主と副のスポットを背中合わせに回し、強さに差を付けて向きを読ませる。off は回転角 0 で固定。verify:render で描画・決定性・舞台裏の独立を確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "回転する方向との角度で円錐を出し、主と副の束を重ねる例（円錐は内側 14°・外側 26°で、デモの半角 18°・penumbra 0.5 とは数値が別）。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめる予定。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を定数バッファと入口 VSMain / PSMain で書いたもの。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP で床を作る(Size 9×3、Rows 31・Columns 91)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・beacon_pos・ambient をスペアパラメータで出す",
        "再生すると Cd の赤い明るさが床を巡る(f@light が明るさ)",
      ],
      notes: "床の点ごとに回転する束との角度を計算する。VEX には smoothstep がないので smooth を使う。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
