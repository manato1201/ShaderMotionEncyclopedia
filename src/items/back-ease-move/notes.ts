/* 一度だけ行き過ぎる(バック) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/back-ease-move.glsl|.hlsl・houdini/back-ease-move/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "箱は目標の門を一度だけ越えて、ゆっくり戻って門の位置に収まる。弾性のように何度も振れないので、到着の合図として読みやすい。",
  caution: "係数を大きくすると行き過ぎが目立ち、UI では隣の要素に重なって見える。行き過ぎ量は距離の 5〜10% 程度に留める。",
  tips: ["係数 c1 = 1.70158 で行き過ぎは約 10%。半分にすると約 2.7% になる", "出現・拡大・定位置への収まりなど、到着を伝える動きに向く", "戻る区間は行き過ぎた分だけなので、全体の時間は少し長めに取る"],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は「行き過ぎずに止まる」の形に切り替える。",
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
