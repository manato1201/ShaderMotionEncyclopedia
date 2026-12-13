/* 曲線の道筋を進む(パス追従) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/path-follow-curve.glsl|.hlsl・houdini/path-follow-curve/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "玉は床に描かれた曲線の上を進み、円錐の先が進む向きを指し続ける。曲がりが強いところで向きの変わり方が速くなる。比較の直線では、同じ始点と終点でも印象が平らになる。",
  caution: "曲線の上では、パラメータの進み具合と実際の距離が一致しないことがある。等速にしたいときは弧長で割り直す必要がある。",
  tips: ["制御点を動かすだけで道筋を設計でき、キー打ちより直しやすい", "向きは接線、傾きは曲率に比例させると乗り物らしくなる", "道筋の線を見せるかどうかで、説明的にも自然にもできる"],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は「直線で進む」の形に切り替える。",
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
