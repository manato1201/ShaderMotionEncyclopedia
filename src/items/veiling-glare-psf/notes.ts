/* ベイリンググレア(広い散乱) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/veiling-glare-psf.glsl|.hlsl・houdini/veiling-glare-psf/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "暗部ほど持ち上がり方が目立つ所を見る。光源から遠い場所にも及ぶ点も確認する。",
  caution: "ブルームと重ねると二重に明るくなる。裾の広さの調整が難しい。",
  tips: ["黒浮きが本体", "裾の広い点像分布で表す"],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSLの芯(広い裾のPSFで暗部を持ち上げる)を読み込むShaderMaterial生成。uOn=0で澄んだコントラストになる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "強い光がレンズ内で広い裾を持つPSFで画面全体へ散り、暗部を持ち上げるベイリンググレアの芯。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
