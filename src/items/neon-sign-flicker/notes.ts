/* ネオン管のちらつき(点滅の不調) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/neon-sign-flicker.glsl|.hlsl・houdini/neon-sign-flicker/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "輪と横棒のネオン管が、短くほぼ消えては戻る。落ちている間も管の形は薄く残り、周りの壁と床の色の反射だけが先に消える。off では管も反射も安定して光り続け、ただの明るい看板になる。",
  caution: "点滅を速くしすぎると目に障り、光過敏の人には危険になる。消灯は短く回数を絞り、明るさの振れ幅も抑える。乱数で毎フレーム決めるとシークで絵が変わるので、時刻の表で決める。",
  tips: [
    "消灯の時刻と長さを表で決めると、不規則に見えて再現性がある",
    "管の発光と周りを照らす光を同じ係数で動かすと、反射まで一緒に消えて本物らしくなる",
    "消灯の前後に半分の明るさの瞬間を入れると、再点灯の「パチッ」が伝わる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "明るさは消灯の表(開始時刻と長さ)と 13Hz の小さな震えで決まる。off は係数 1 で安定点灯。管の素材と点光源に同じ係数を掛ける。verify:render で描画・決定性・舞台裏の独立を確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "看板の中心からの距離で光の届き方を決め、消灯の表と同じ時刻で明るさを落とす例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめる予定。",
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
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・sign_pos・ambient をスペアパラメータで出す",
        "再生すると Cd の色の反射が消灯の時刻に合わせて落ちる(f@light が明るさ)",
      ],
      notes: "床の点ごとに看板からの距離と消灯の表で明るさを計算する。VEX には smoothstep がないので smooth を使う。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
