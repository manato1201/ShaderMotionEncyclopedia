/* 方解石の複屈折（二重に見える文字） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/birefringence-double-refraction.glsl|.hlsl・houdini/birefringence-double-refraction/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "結晶の下の文字が二重になっていること、結晶を回すと片方の像だけが回ることを見る。",
  caution: "ずれの量と向きは結晶の光学軸で決まる。厚みを増やすほど像は離れる。",
  tips: ["異常光の像だけをずらして重ねるとそれらしくなる", "偏光板を通すと片方の像が消える"],
  methods: {
    three: {
      lang: "ts",
      notes: "実物の場面を組み、絵は時間 t と比較の on だけで決める。位相は t / 4 の小数部で、ループの頭と尻が一致する。off は「ただの透明な板で像は一つ」、on は「文字が二重に分かれて見える」。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "文字模様を常光位置と異常光位置(結晶回転で向きが変わるずれ)で標本化し平均する。off はずれなしで像は一つ。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・split を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
