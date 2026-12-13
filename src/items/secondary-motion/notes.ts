/* 付随する部分の動き(セカンダリ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/secondary-motion.glsl|.hlsl・houdini/secondary-motion/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "本体が向きを変えるたび、アンテナは反対側へ倒れてから追い越して揺れる。本体だけでは分かりにくい加速度の変化が、アンテナの倒れ方で読める。",
  caution: "付随部分の揺れが主役より目立つと、視線がそちらへ奪われる。揺れ幅は本体の動きを説明する範囲に留め、色も主役より弱くする。",
  tips: ["本体の加速度に比例して倒し、ばねで戻すと自然な遅れになる", "揺れの周期は本体の往復より少し短くすると、収まりが読める", "耳・飾り・ケーブルのような軽い部分ほど大きく揺らす"],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は「アンテナも一体で動く」の形に切り替える。",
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
