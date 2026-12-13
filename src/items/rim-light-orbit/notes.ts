/* リムライトの周回(輪郭の光が移る) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/rim-light-orbit.glsl|.hlsl・houdini/rim-light-orbit/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "暗いマネキンの肩と頭の輪郭に、青白い明るい線が入る。光が後ろを振れるにつれて、線は右肩から左肩へ移り、体の形が線の移動で読める。off では真後ろから照らすので、輪郭は両側に均等に入って止まる。",
  caution: "正面の光を残しすぎると輪郭の線が埋もれる。環境光は形がかろうじて読める程度に落とす。光が横に回りすぎると正面を照らし始めて、リムライトでなくなる。",
  tips: [
    "光は被写体の真後ろを中心に ±60° 程度で振ると、輪郭の線が左右へ移る",
    "正面は弱い環境光だけにして、輪郭の線との明暗差を大きくする",
    "点光源を使うと距離で明るさが落ち、輪郭に濃淡が出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "光の方位は真後ろを中心に cos で振り、点光源の位置を円周上に置く。off は方位を真後ろに固定する。verify:render で描画・決定性・舞台裏の独立を確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "視線と法線の角度から輪郭の強さを出し、光の方位で左右の偏りを付ける例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめる予定。",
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
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・swing・ambient をスペアパラメータで出す",
        "再生すると Cd の明るい側が左右へ移る(f@light が明るさ)",
      ],
      notes: "床の点ごとに輪郭の式と光の位置からの減衰を計算する。VEX には smoothstep がないので smooth を使う。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
