/* ジャイロイド格子(周期構造のブロック) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/gyroid-triply-periodic-surface.glsl|.hlsl・houdini/gyroid-triply-periodic-surface/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "どの方向から見ても同じ周期で穴が続く点を見る。offの詰まった塊と比べると、同じ外形でも軽さの印象がまるで違う。",
  caution: "式の近似であるため、真の極小曲面とはわずかに異なる。",
  tips: ["閾値を変えると壁の厚さが変わる", "多孔質材料や光学構造の設計に使われる"],
  methods: {
    three: {
      lang: "ts",
      notes: "ジャイロイドの陰関数の帯をマーチングテトラヘドラで立体化し、立方体ブロックとして回す。offは同じ大きさの詰まった塊。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ジャイロイド場の等値面を箱の内部でレイマーチングし、回転しながら穴の続く格子を見せる。off は同じ箱の中実表示。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・threshold・scale を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
