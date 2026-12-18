/* アディティブアニメーション — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/additive-animation.glsl|.hlsl・houdini/additive-animation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "左奥の半透明のゴーストが差分なしの歩行(土台)、手前の青い人物が合成結果。脚の歩行は両者で同じまま、珊瑚色の右腕だけが上がって手を振り(残像の扇つき)、体が少し傾く。重みが下がると手振りだけが消えて歩行に戻る。比較を切るとゴーストも消え、歩行だけになる。",
  caution: "差分は基準姿勢からのずれなので、基準が違うアニメーションに足すと姿勢が崩れる。回転の差分はクォータニオンで扱い、角度の単純な足し算にしない。重みを急に変えるとポーズが跳ぶ。",
  tips: [
    "差分素材は「基準姿勢との差」だけを記録する",
    "重みは滑らかに上げ下げすると出入りが自然になる",
    "上半身だけ・腕だけと、部位ごとに重みを分けられる",
    "呼吸や揺れのような小さな動きを足すのにも向く",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は効果なしの形に切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "人物そのものではなく、加算の重みで箱を傾けて持ち上げる簡略版。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。先頭の // @verify 行が入口とプロファイルを示す。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で 2 点を作る(0 番が主役、1 番が目標や基準)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "build.py は 3 つの時刻で値が期待どおりかと、球が 2 個コピーされることを確かめる作りになっている。",
      verified: true,
    },
  },
};
export default notes;
