/* 稲光の閃光(短い二重の発光) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/lightning-flash.glsl|.hlsl・houdini/lightning-flash/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "柱の列とマネキンが暗い青に沈み、閃光の瞬間だけ輪郭と影が硬く浮かぶ。閃光は一瞬で消えず、小さくもう一度光ってから暗さに戻る。off では月明かりの明るさで一定に照らされ、雨だけが降り続ける。",
  caution: "閃光を強く速く繰り返すと光過敏の人には危険になる。回数を絞り、最大の明るさも抑える。真っ暗にしすぎると閃光の合間に何も読めないので、弱い月明かりを残す。",
  tips: [
    "閃光は exp(-k·|Δt|) の減衰に、少し遅れた副閃光を重ねると雷らしくなる",
    "閃光の方向を固定すると影の向きがそろい、光源の位置が想像できる",
    "暗い間も雨や霧など弱い動きを残すと、止まって見えない",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "閃光の強さは主閃光と副閃光の指数減衰の和で決まる。雨は固定シードの位置を t で落とすだけなので決定的。off は閃光なしで月明かりを上げる。verify:render で描画・決定性・舞台裏の独立を確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "閃光の減衰式をそのまま明るさに使う例（主・副閃光ともデモと同じ 3 回・同じ時刻）。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめる予定。",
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
        "再生すると Cd が閃光の時刻に青白く跳ね上がる(f@light が明るさ)",
      ],
      notes: "床の点ごとに閃光の減衰と方向の拡散を計算する（主・副閃光とも 3 回分）。VEX には smoothstep がないので smooth を使う。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
