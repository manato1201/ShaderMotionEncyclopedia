/* ラングトンの蟻 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/langtons-ant-turmite.glsl|.hlsl・houdini/langtons-ant-turmite/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "色の反転と進路変更の対応と、混沌の後に規則的な帯が現れる転機。",
  caution: "高速道路が現れるまでの歩数が長く、短い観察では混沌にしか見えない。",
  tips: ["色数を増やすと多様な振る舞いが出る", "単純な規則からの創発の例である"],
  methods: {
    three: {
      lang: "ts",
      notes: "11800ステップを事前に計算し、反転したマスだけ色を更新する。最後に巻き戻してループへ戻す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "36×24格子でラングトンの蟻を900歩までシミュレーションし、軌跡を点で描く。off は歩数を0にして初期配置だけ。",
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
        "スペアパラメータ time・loop・on・steps を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。hython では cook まで通るが、値の確認(build.py の検査)が通っていない。",
      verified: false,
    },
  },
};
export default notes;
