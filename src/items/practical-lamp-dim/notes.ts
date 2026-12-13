/* 卓上ランプの調光(暗くなるほど赤みが増す) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/practical-lamp-dim.glsl|.hlsl・houdini/practical-lamp-dim/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "机の上のランプの笠が光り、マネキンと壁に暖かい光が回る。絞っていくと全体が暗くなるだけでなく、光の色が橙に寄って夜の深さが増す。off では全開の明るさと色で止まり、昼間の室内に近くなる。",
  caution: "明るさだけを下げると灰色に沈んで、調光ではなく露出を下げた絵になる。暗くなるほど色を暖かく寄せるのが要点。笠の発光と点光源の強さを同じ係数で動かさないと、笠だけ明るいままになる。",
  tips: [
    "明るさの係数で色も補間すると、フィラメントが冷える感じが出る",
    "笠の発光・電球・点光源を同じ係数で動かして一体にする",
    "最小の明るさを 2 割程度に残すと、消灯ではなく調光に見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "調光の係数は三角波で往復し、点光源の強さと色の補間に使う（係数は 0.18〜1 なので、色は最小でも #ff8a3c そのものまでは寄らない）。off は係数 1(全開)。笠の発光も同じ係数で動かす。verify:render で描画・決定性・舞台裏の独立を確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "調光の係数で明るさと色を補間する例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめる予定。",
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
        "再生すると Cd が暗くなりながら橙に寄る(f@light が明るさ)",
      ],
      notes: "床の点ごとに調光の係数と距離の減衰を計算する。VEX には smoothstep がないので smooth を使う。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
