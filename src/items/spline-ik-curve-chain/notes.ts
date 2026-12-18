/* 曲線で操る尻尾・背骨(スプラインIK) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/spline-ik-curve-chain.glsl|.hlsl・houdini/spline-ik-curve-chain/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "尻尾が曲線に沿って滑らかにうねる所を見る。offでは関節ごとに折れ曲がり、形がぎこちなくなる。",
  caution: "曲線の長さが変わると骨が伸び縮みして見える場合がある。ねじれの制御は別途必要になる。",
  tips: ["曲線の長さを一定に保つ", "ねじれは端の向きで制御する"],
  methods: {
    three: {
      lang: "ts",
      notes: "生き物の尻尾の節を、制御点の動くCatmull-Rom曲線へ弧長で等間隔に沿わせる。offは関節角を段階的に回す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "3次ベジェ曲線上の位置と接線で関節列を配置するスプラインIKの芯。曲線の形を整えるだけで全体が滑らかに曲がる。offは制御点列の折れ線。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・amount を出し、time にキーを打つ",
        "Cd が色、value が芯の量になる。on を 0 にすると比較の off になる",
      ],
      notes: "グリッドの各点をuvとして同じ芯の計算を評価し、Cdに色、valueに芯の量、変位を点位置へ書く。on=0が比較のoff。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
