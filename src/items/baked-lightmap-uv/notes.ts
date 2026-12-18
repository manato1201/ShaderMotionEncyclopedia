/* ライトマップ焼き込み — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/baked-lightmap-uv.glsl|.hlsl・houdini/baked-lightmap-uv/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "隅の暗さと光の溜まりが壁・床のテクスチャに固定されている点を見る。デモでは光は動かさないので、焼き込みが追随しない性質は説明上の注意。",
  caution: "動く光や物には追随できず、UVの解像度と継ぎ目が品質を左右する。",
  tips: ["重ならない専用UVを用意する", "動的物はプローブで受ける"],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSLの芯(第2UVへ焼いた照度をアルベドへ掛ける)を読み込むShaderMaterial生成。uOn=0で平坦な照度になる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "第2UV(lightmap UV)へ事前計算した放射照度(窓光の溜まり+跳ね返り+隅の暗がり)を焼き、実行時はアルベドへ掛けるだけの芯。時間に依存しないのが焼き込みの証拠。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
