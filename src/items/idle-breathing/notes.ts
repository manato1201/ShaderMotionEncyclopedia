/* 待機中の呼吸(アイドル) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/idle-breathing.glsl|.hlsl・houdini/idle-breathing/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "胸が横へ少し膨らみ、肩と頭がわずかに上がってから、長めの時間をかけて戻る。比較の完全に止まった姿と並べると、微動の有無で生きている感じが変わることが分かる。",
  caution: "膨らみを大きくしすぎると風船のようになる。胸の横方向で数パーセント、肩の上下は数センチ相当に抑える。",
  tips: ["吸う時間より吐く時間を長くすると、落ち着いた呼吸になる", "胸・肩・頭を少しずつ遅らせて動かすと、波のように伝わる", "待機中は呼吸に小さな重心移動を重ねると、さらに自然になる"],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は「完全に止まっている」の形に切り替える。",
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
