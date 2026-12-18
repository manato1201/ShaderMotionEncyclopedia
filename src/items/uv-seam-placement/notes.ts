/* UV継ぎ目の配置 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/uv-seam-placement.glsl|.hlsl・houdini/uv-seam-placement/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "継ぎ目の線が大陸を切るか海に隠れるかを見る。極付近で経線が集まる歪みも確認する。",
  caution: "継ぎ目ではテクスチャの連続性が切れ、ミップで色がにじむことがある。",
  tips: ["継ぎ目は裏側や稜線など目立たない所へ置く", "切れ目を増やすほど歪みは減るが継ぎ目は増える"],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSLの芯(継ぎ目経度の選択)を読み込むShaderMaterial生成。uOn=0で継ぎ目が正面へ来る。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "球面UVの切れ目(継ぎ目)を置く経度を選ぶ芯。onは裏側の海へ、offは正面の大陸へ継ぎ目が来て模様が断ち切れる。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
