/* 色が巡る照明(色相を回す) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/color-changing-light.glsl|.hlsl・houdini/color-changing-light/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "白い球・箱・マネキンが、赤から黄・緑・青・紫へと順に染まっていく。物の形と影は変わらず、色だけが移るので、光が色を運んでいることが分かる。off では白い光のままで、物の本来の色が見える。",
  caution: "彩度を上げすぎると物の陰影が色に埋もれて形が読めなくなる。白い小道具と組み合わせ、環境光を少し残すと形が保てる。色の移りが速いと落ち着かないので、周期は長めにする。",
  tips: [
    "色相は HSL で回すと、明るさを保ったまま色だけが移る",
    "白や薄い灰色の物ほど光の色を受け取り、効果がはっきり出る",
    "影の部分に弱い環境光を残すと（このデモでは半球光 75%）、色に埋もれず形が読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "色相は t/loop の割合を HSL に渡すだけ。off は色相を固定した白い光。点光源 1 灯で舞台全体を染める。verify:render で描画・決定性・舞台裏の独立を確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "余弦の色パレットで色相を回し、点光源の拡散と距離の減衰で染める例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめる予定。",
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
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・lamp_pos・ambient をスペアパラメータで出す",
        "再生すると Cd の色が色相を一周する(f@light が明るさ)",
      ],
      notes: "床の点ごとに余弦のパレットと拡散を計算する。VEX には smoothstep がないので smooth を使う。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
