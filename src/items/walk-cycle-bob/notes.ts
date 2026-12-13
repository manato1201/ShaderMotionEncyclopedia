/* 歩行の上下動(歩きの周期) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/walk-cycle-bob.glsl|.hlsl・houdini/walk-cycle-bob/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "右脚が前へ出るとき左腕が前へ出て、体は脚が前後に開く瞬間に一番低く、脚がそろう瞬間に一番高くなる。床の帯が後ろへ流れる速さと脚の動きが合っているので、その場で歩いているように見える。",
  caution: "上下動の周期が脚とずれると、跳ねているように見える。体が一番低くなるのは両脚が前後に開いて支える瞬間、一番高いのは片脚で支えてもう一方の脚がそろう瞬間。",
  tips: ["上下動は歩数と同じ回数だけ繰り返す(左右 2 歩で 2 回)", "腕は同じ側の脚と逆位相に振ると歩きらしくなる", "床や背景を流す速さを歩幅に合わせると、滑りが消える"],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は「脚も体も止まったまま滑る」の形に切り替える。",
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
