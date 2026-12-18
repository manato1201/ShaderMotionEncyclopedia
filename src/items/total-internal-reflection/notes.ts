/* 水中から見た水面(スネルの窓) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/total-internal-reflection.glsl|.hlsl・houdini/total-internal-reflection/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "真上の明るい窓と周りの鏡の境界。波で境界が揺れること。",
  caution: "臨界角は屈折率の比で決まる。表面の粗さがあると境界はぼける。",
  tips: ["境界の急さを見る", "屈折率比で角度を決める"],
  methods: {
    three: {
      lang: "ts",
      notes: "水面のシェーダーで窓の内側を空、外側を水中の色にして、境界に明るい輪を引く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "臨界角asin(1/1.33)の内側だけ空が見え、外側は全反射で鏡になるスネルの窓の芯。uvの半径が視線の入射角。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
