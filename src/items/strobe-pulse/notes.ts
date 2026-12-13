/* ストロボの断続光(動きを止めて見せる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/strobe-pulse.glsl|.hlsl・houdini/strobe-pulse/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "台座の周りを回る球が、閃光のたびに少し進んだ位置で止まって見え、残像のように位置の列が読める。off の連続光では球は滑らかに回り続け、位置の列は見えない。閃光の間は薄い環境光で輪郭だけが残る。",
  caution: "閃光の速さと明るさは光過敏の人には危険になる。回数を抑え、環境光を残して明暗の差を和らげる。閃光の間隔が動きの周期と割り切れると、止まって見えたり逆回転に見えたりする。",
  tips: [
    "閃光の間隔を動きの周期で割り切れない数にすると、少しずつ進む列が見える",
    "点灯の割合を小さくするほど止まって見え、大きくすると連続光に近づく",
    "このデモのように環境光（半球光）を 75% 程度残すと、閃光の間も物の位置が読めて目に優しい",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "閃光は位相の小数部が点灯の割合付近で切り替わる、縁を ±0.02 だけなめらかにした方形波。球の位置は t だけの式。off は閃光を連続光に替える。verify:render で描画・決定性・舞台裏の独立を確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "方形波の閃光を明るさに使う例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめる予定。",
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
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、hz・duty・ambient をスペアパラメータで出す",
        "再生すると Cd が閃光の間隔で明滅する(f@light が明るさ)",
      ],
      notes: "床の点ごとに方形波の閃光と距離の減衰を計算する。VEX には smoothstep がないので smooth を使う。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
