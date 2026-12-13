/* 目標を見続ける(注視) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/look-at-target.glsl|.hlsl・houdini/look-at-target/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "台の上の円錐の先が、周りを回る小さな玉をずっと指し続ける。玉が真後ろへ回ると向きが大きく回り、上下の傾きも玉の高さに合わせて変わる。",
  caution: "目標が真上や真下に来ると向きが定まらず、急に回転することがある。上下の傾きに上限を付け、真後ろでは回る向きを決めておく。",
  tips: ["向きは目標位置との差ベクトルから作る。手打ちの角度より壊れにくい", "即時に向けると機械らしく、少し遅らせると生き物らしくなる", "視線の先に小さな印を置くと、見ていることが観客に伝わる"],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は「正面を向いたまま」の形に切り替える。",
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
