/* 減速して止まる(イーズアウト) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/decelerate-move.glsl|.hlsl・houdini/decelerate-move/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "床の目盛りは初め広く、終点に近づくほど詰まっていく。箱は最初の 0.6 秒で半分近く進み、最後はそっと門に収まる。比較の等速と比べると到着の静かさがはっきりする。",
  caution: "出だしが最高速なので、静止していた物が突然跳び出すように見えることがある。短い予備動作や小さな加速を前に付けると自然になる。",
  tips: ["p = 1 − (1 − u)² が基本形。指数を上げると止まり際がさらに長く粘る", "UI の出現や定位置への収まりは、ほぼこの形で足りる", "移動時間を長くしすぎると、止まる直前の微動が長く感じられる"],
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
