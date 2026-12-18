/* ホワイトノイズ(平坦な周波数分布) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/white-noise-flat-spectrum.glsl|.hlsl・houdini/white-noise-flat-spectrum/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "隣り合う値に相関がないことと、ぼかしで消える速さを見る。他の色のノイズとの周波数の違いの基準になる。",
  caution: "そのまま使うと高周波が強すぎて、縮小時に折り返しやちらつきが出る。",
  tips: ["他のノイズを作る出発点として使う", "時間方向にも独立にするとちらつきが最大になる"],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSLの芯(画素ごとの無相関ハッシュ)を読み込むShaderMaterial生成。uOn=0で滑らかな画面になる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "画素ごとに無相関なハッシュ値を引くホワイトノイズの芯。全周波数に等しい成分を持つため最もざらつく。offは滑らかな放送画面。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
