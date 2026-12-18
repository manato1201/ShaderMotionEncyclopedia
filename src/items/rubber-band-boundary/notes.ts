/* 境界のゴム抵抗 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/rubber-band-boundary.glsl|.hlsl・houdini/rubber-band-boundary/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "端を越えると追従率が下がって動きが重くなり、行き過ぎた余白に半透明の伸縮バンドが伸びて、行き過ぎは最大 0.41m で止まること。指の残像は引っ張った軌跡。離すと弾んで限界位置へ戻る。off では端で急に止まる。",
  caution: "抵抗が強すぎると操作が壊れているように感じられる。戻り先が曖昧だと現在位置を見失う。",
  tips: ["超過分に対する抵抗は徐々に増やす", "戻り先は限界位置に固定する"],
  methods: {
    three: {
      lang: "ts",
      notes: "カード列の最小構成。行き過ぎへのゴム抵抗と戻りの減衰振動を同じ式で計算する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "リストの行き過ぎにラバーバンド関数を適用し、離した後は減衰振動で戻す。off は端で止まる。",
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
        "スペアパラメータ time・loop・on・resistance を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
