/* 加速して進む(イーズイン) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/accelerate-move.glsl|.hlsl・houdini/accelerate-move/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "等間隔の時刻に置いた床の目盛りを見ると、初めは間隔が詰まって、後半ほど広がっている。箱は出だしでほとんど進まず、最後の 0.6 秒で一気に終点へ届く。",
  caution: "終点で最高速のまま止まるので、到着先で何かにぶつかる・画面外へ抜ける理由がないと不自然に見える。止まる場所では減速と組み合わせることが多い。",
  tips: ["p = u² が基本形。指数を 3 にすると出だしがさらに重くなる", "去る動き・落ち始める動き・発進する乗り物に合う", "到着を見せたいときは減速側とつないで加速→減速の山を作る"],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は「等速で進む」の形に切り替える。",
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
