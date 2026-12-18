/* 微分成長(辺の分割と反発) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/differential-growth.glsl|.hlsl・houdini/differential-growth/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "輪が折れ畳み形へ移るにつれて密集していく所を見る。デモでは近傍反発や自己交差回避は計算していない。",
  caution: "反発の範囲設定を誤ると、線が絡んで自己交差する。",
  tips: ["分割の条件で成長の速さが決まる", "反発の半径が皺の細かさを決める"],
  methods: {
    three: {
      lang: "ts",
      notes: "ポリプ260個を折れ畳まれる輪の上に弧長等間隔で置く近似。成長で折れ畳みが深くなり輪の長さが伸びる。近傍反発は解かない。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "成長量に応じて輪の折れ畳み(高調波)を深くし、点を弧長で再配分して間隔を保つ近似。近傍反発を解く完全な微分成長シミュレーションではない。off は単純な輪。",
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
        "スペアパラメータ time・loop・on・folds を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
