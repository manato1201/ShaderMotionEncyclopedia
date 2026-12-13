/* 等速で進む(リニア) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/linear-move.glsl|.hlsl・houdini/linear-move/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "床の目盛りは等間隔の時刻に置いた印で、等速のときは箱が目盛りを同じ間隔で通過する。比較を切ると、最初と最後はゆっくり、中ほどだけ速くなることが目盛りの通過間隔で分かる。",
  caution: "等速は開始と終了で速度が突然変わるので、短い移動では衝撃のように見える。止まる時間を前後に置くか、機械的な対象に限ると違和感が少ない。",
  tips: ["目盛りや残像を等間隔の時刻で置くと、速さが一定かどうかを目で確かめられる", "進行バーやベルトなど、残り時間が読めることが価値になる対象に向く", "生き物らしくしたいときは、等速のままにせず前後だけでも緩急を付ける"],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は「加速と減速を付ける」の形に切り替える。",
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
