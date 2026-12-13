/* 逆光の上昇(影が縮んでいく) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/backlight-rise.glsl|.hlsl・houdini/backlight-rise/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "柱とマネキンが逆光で暗い影絵になり、長い影がカメラの方へ伸びる。光が上がるにつれて影は縮み、輪郭の上部に光の縁が現れる。off では光が中ほどの高さに止まり、影の長さも変わらない。",
  caution: "光が低すぎると影が舞台からはみ出して長さの変化が読めない。被写体と光の距離で影の伸び方が決まるので、先に一番低い位置で影の先を確認する。正面の環境光は影絵が読める程度に残す。",
  tips: [
    "光が高いほど影は短くなり、低い所ほど高さの変化に対する影の伸縮が大きく見える",
    "高さは三角波で往復させると、上がって下がる一日の移りがループする",
    "光の円盤を見せると、影の変化の理由が一目で伝わる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "光の高さは三角波で往復し、平行光源と光の円盤を同じ高さに置く。off は高さを中央に固定する。verify:render で描画・決定性・舞台裏の独立を確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "光の高さから拡散と光の届き方を出す例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめる予定。",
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
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・ambient をスペアパラメータで出す",
        "再生すると Cd の明るさが光の高さに合わせて移る(f@light が明るさ)",
      ],
      notes: "床の点ごとに光の高さと拡散を計算する。VEX には smoothstep がないので smooth を使う。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
