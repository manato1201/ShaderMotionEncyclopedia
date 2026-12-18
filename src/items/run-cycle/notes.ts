/* ランニングサイクル — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/run-cycle.glsl|.hlsl・houdini/run-cycle/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では脚が大きく振れ、両足が浮く瞬間があり、体が前傾して上下する。off では姿勢のまま床だけが流れて滑って見える。膝の曲がりと腕振りが歩きとの違いを作る。",
  caution: "脚の振れだけ大きくしても走りに見えない。滞空期の上下動と前傾、後ろ脚の膝の深い曲がりが要る。床の流れる速さと歩幅が合わないと足が滑る。",
  tips: [
    "滞空期(両足が浮く時間)が歩きと走りの決定的な違い",
    "後ろへ蹴った脚は膝を深く曲げて前に戻す。振り子のままでは遅く見える",
    "腕は肘を約 90° に曲げ、脚と逆位相で振る",
    "前傾は速度に比例させる。速いほど倒れる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "関節のあるマネキンの姿勢を位相の式で決め、床の帯を歩幅に合わせて流す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "主役の箱を走りの上下動と前傾で動かす最小形。デモの姿勢計算と同じ位相・振幅を使う。",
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
        "Line(2 点)を置く(0 番が主役、1 番が基準)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで loop・on を出す",
        "Copy to Points で球を置くと、主役と基準の位置が見える",
      ],
      notes: "2 点のうち主役を上下動と前傾で動かし、value に上下動を書く。on=0 で静止する。",
      verified: true,
    },
  },
};
export default notes;
