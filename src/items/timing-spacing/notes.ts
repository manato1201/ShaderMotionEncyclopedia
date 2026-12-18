/* タイミングとスペーシング — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/timing-spacing.glsl|.hlsl・houdini/timing-spacing/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on ではボールが端でゆっくり、中間で速く進み、等時間間隔の残像が両端で詰まって中間で広がる。off では残像が等間隔に並び、機械的な等速運動になる。残像の間隔そのものがスペーシングの見える形。",
  caution: "イージングを強くしすぎると、両端で止まりすぎて間延びする。動きの目的(重い物はゆっくり加速、軽い物は素早く)に合わせて曲線を選ぶ。",
  tips: [
    "残像を等時間間隔で置くと、スペーシングが目で見える",
    "加速は間隔が広がること、減速は間隔が詰まること",
    "タイミング(総時間)とスペーシング(配分)は別々に設計する",
    "止め(ホールド)を入れると次の動きが際立つ",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ボールの位置をイージング曲線で決め、過去の位置に残像を等時間間隔で置く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "主役の箱をイージングで往復させる最小形。off は等速の三角波になる。",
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
        "Copy to Points で球を置くと、現在位置と到達点が見える",
      ],
      notes: "2 点のうち主役をイージングで動かし、value に位置を書く。on=0 で等速になる。",
      verified: true,
    },
  },
};
export default notes;
