/* 符号付き距離場と等高線 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sdf-isoline-field.glsl|.hlsl・houdini/sdf-isoline-field/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "輪郭が形に沿って広がる様子を見る。デモは曲線を拡縮する近似なので、凹みでの距離や線の太さは厳密には一定でない点も確認する。",
  caution: "近似距離では等高線の間隔が歪み、後段の処理の前提が崩れることがある。",
  tips: ["符号の約束を最初に決める", "等高線で距離の正確さを目視する"],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSLの芯(SDFの等値線)を読み込むShaderMaterial生成。uOn=0で粗いボクセル近似になる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "符号付き距離場dから距離一定の輪郭(d=constの等値線)を直接取り出す芯。offは粗いボクセル化で縁がギザギザになる。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
