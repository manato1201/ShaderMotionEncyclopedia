/* 移動するスポットライト(光源ごと横へ運ぶ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/moving-spotlight.glsl|.hlsl・houdini/moving-spotlight/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "天井のレールの上を器具が左右へ滑り、斜め前方（的は器具と同じ x、z=-0.4）の光の円が台座から台座へ移る。光の円の中に入った物だけがはっきり見え、影の向きはほぼ一定に保たれる。off では器具が中央に止まり、中央の台座だけが照らされ続ける。",
  caution: "移動の速さが一定だと端で急に折り返して見える。cos の往復にすると端でゆっくりになり、折り返しが自然になる。器具を運ぶ範囲が広いほど、光の円が舞台の端で切れないか床の広さと合わせる。",
  tips: [
    "位置は x = A·cos(2πt/T) の往復にすると、端で減速して折り返しが目立たない",
    "的(target)は器具と同じ x で一緒に横へ動かすと、影の向きが変わらず「運ぶ」感じが強くなる",
    "レールと器具を見せると、光がなぜ動くのかが説明なしで伝わる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "器具の位置は cos の式だけで決まるので、シークしても同じ姿になる。off は振幅 0(中央に固定)で、スポット自体は点けたまま比べる。verify:render で描画・決定性・舞台裏の独立を確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ライトの仕組みを使わず、器具の位置を cos で決めて円錐と拡散を画素ごとに計算する例（円錐は内側 10°・外側 16°で、デモの半角 14°・penumbra 0.5 とは数値が別）。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめる予定。",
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
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・amp・spot_y・spot_z・inner・outer・ambient をスペアパラメータで出す",
        "再生すると Cd の明るい円が x = ±2.2 の間を往復する(f@light が明るさ)",
      ],
      notes: "床の点ごとに円錐と拡散を計算する。VEX には smoothstep がないので smooth を使う。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
