/* 頭だけ振り向く(視線追従) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/head-turn-tracking.glsl|.hlsl・houdini/head-turn-tracking/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "マネキンの体は正面を向いたまま、頭だけが左右へ動く玉を追う。玉が端へ行くと首は 55 度で止まり、それ以上は追えず玉とのずれが残る。鼻の向きと玉の位置のずれが遅れを示す。",
  caution: "首の範囲を超えて回すと不気味になる。限界で止め、さらに追うなら体ごと向きを変える段階を足す。",
  tips: ["目標の角度を首の範囲で切り取る(clamp)のが基本", "0.15〜0.2 秒の遅れを付けると、機械的な即時追従と区別できる", "振り向きの速さに上限を付けると、急な切り返しでも自然になる"],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は「頭も正面のまま」の形に切り替える。",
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
