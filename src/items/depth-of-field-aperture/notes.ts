/* 被写界深度（絞りで前後のぼけを変える） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/depth-of-field-aperture.glsl|.hlsl・houdini/depth-of-field-aperture/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "焦点の合った列だけ輪郭がはっきりし、手前と奥が丸いぼけになるのを見る。焦点はゆっくり移動する。",
  caution: "ぼけは明るい部分ほど大きく丸くなる。前景のぼけは主役に被せすぎない。",
  tips: ["焦点距離と絞りで合焦範囲が決まる", "ぼけの形は絞りの羽根の形になる"],
  methods: {
    three: {
      lang: "ts",
      notes: "花の列6列(列間隔1.05m・奥行き5.25m)を置き、焦点位置を手前から奥へ往復させる。onでは焦点から離れた列ほど柔らかい円スプライトでぼかし、offでは全列を鮮明に描く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "錯乱円(CoC)=絞り×|深度-焦点距離|/深度でぼけ量を決め、鮮明像とぼけた像を混ぜる被写界深度の芯。uv.yが深度、焦点は列を往復する。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
