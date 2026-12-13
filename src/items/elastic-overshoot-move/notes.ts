/* 弾んで行き過ぎる(弾性) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/elastic-overshoot-move.glsl|.hlsl・houdini/elastic-overshoot-move/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "目標の門を通り過ぎてから戻り、小さく反対側へも振れて収まる。行き過ぎの大きさが回ごとに半分以下になっていくところが、ただの往復と違う点。",
  caution: "振動の回数と行き過ぎ量が大きいと、落ち着かない・安っぽい印象になる。真面目な画面では行き過ぎを距離の 5% 以下に抑える。",
  tips: ["行き過ぎ量は減衰の指数で決まる。2^(-10u) が標準的な強さ", "目標の線や門を置くと、行き過ぎがどれだけか目で測れる", "形の伸縮と合わせると柔らかさが増すが、両方強くするとうるさくなる"],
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
