/* タイミングチャート(コマ数配分の設計) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/timing-chart-frame-allocation.glsl|.hlsl・houdini/timing-chart-frame-allocation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "残像 9 個の間隔が頂点付近で詰まり、落下で開くこと。off の等速では間隔が一定で機械的に見える。",
  caution: "配分だけでは姿勢の質は決まらない。総コマ数が限られると配分の自由度が下がる。",
  tips: ["見せ場へコマ数を寄せる", "配分図と実映像を見比べる"],
  methods: {
    three: {
      lang: "ts",
      notes: "ボールと残像9個の最小構成。頂点で詰め落下で開くコマ配分を同じ式で置く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "跳ねるボールの残像9個を、頂点で詰まり落下で開く配分で置く。off は等速配分。",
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
        "スペアパラメータ time・loop・on・bounces を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
