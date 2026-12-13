/* コマ送りで進む(ステップ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/steps-stop-motion.glsl|.hlsl・houdini/steps-stop-motion/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "箱は 0.3 秒ごとに 0.4 ずつ跳んで進み、間の位置には現れない。傾きもコマごとに切り替わるので、滑らかな移動とは別の質感になる。床の目盛りとコマの位置が一致する。",
  caution: "コマ数が少ないと、意図した手作り感ではなく単なる処理落ちに見えることがある。姿勢や形も一緒に切り替えて、意図だと分かるようにする。",
  tips: ["コマ数は 6〜12 が目安。移動距離をコマ数で割った 1 コマの跳び幅を先に決める", "位置だけでなく傾き・形もコマで切り替えると人形アニメらしくなる", "UI では数字の切り替えや段階表示など、離散的な変化に使う"],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は「滑らかに進む」の形に切り替える。",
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
