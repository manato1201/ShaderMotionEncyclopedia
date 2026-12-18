/* カウンターアニメーション — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/counter-animation.glsl|.hlsl・houdini/counter-animation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では数字が速く回ってからゆっくり 1,280 に近づき、桁が増える瞬間に跳ねる。コインが飛び込み、バーが伸びる。off では最初から 1,280 と表示されるだけになる。",
  caution: "等速で数えると最後まで同じ勢いで、到達の気持ちよさがない。easeOut で減速し、到達の瞬間に一度だけ跳ねさせる。桁区切りのカンマは最初から入れて幅の跳びを防ぐ。",
  tips: [
    "easeOut(速く始めてゆっくり終わる)が数え上げの基本",
    "桁が増える瞬間だけ跳ねさせると節目が伝わる",
    "コインやバーなど別の要素と同期させると報酬感が増す",
    "到達後は少し止める(ホールド)と結果が読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "数値を easeOut で進め、Canvas テクスチャに描いて板に貼る。コインとバーは同じ進行度で動かす。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "主役の箱を数え上げの進行度で伸ばす最小形。off は最初から最終値になる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line(2 点)を置く(0 番が主役、1 番が到達点)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで loop・on を出す",
        "Copy to Points で球を置くと、進行の位置が見える",
      ],
      notes: "2 点のうち主役を進行度で動かし、value に表示数値を書く。on=0 で最初から 1280 になる。",
      verified: true,
    },
  },
};
export default notes;
