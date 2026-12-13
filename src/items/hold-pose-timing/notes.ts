/* 姿勢で止める(ホールド) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/hold-pose-timing.glsl|.hlsl・houdini/hold-pose-timing/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "腕は 0.5 秒で次の角度へ振れて、1 秒間ぴたりと止まる。止まっている間に姿勢の形が読める。比較を切ると同じ角度の間をゆっくり流れ続け、どこが決め姿勢か分からなくなる。",
  caution: "止める時間が長すぎると止まった絵に見え、短すぎると読み取れない。姿勢の差が小さいときほど、止める時間を長くする必要がある。",
  tips: ["移動 0.5 秒に対して止め 1 秒、のように比率で設計すると調整しやすい", "決め姿勢はシルエットが一番違う形を選ぶと、止めた意味が出る", "止めている間も呼吸などの小さな動きを残すと、死んだ絵にならない"],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は「止まらずに流れ続ける」の形に切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "主役の箱だけを頂点シェーダーで動かす例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を HLSL で書いたもの。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で 2 点を作る(0 番が主役、1 番が目標や基準)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "build.py は 3 つの時刻で値が期待どおりかと、球が 2 個コピーされることを確かめる作り。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
