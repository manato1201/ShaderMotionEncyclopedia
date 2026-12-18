/* 空間占拠法(誘引点による枝分かれ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/space-colonization-branching.glsl|.hlsl・houdini/space-colonization-branching/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "誘引点が消えるにつれて枝が広がる様子を見る。枝先が誘引点の平均方向へ伸びる点を確認する。",
  caution: "誘引点の分布が悪いと枝が偏り、届かない領域が残る。",
  tips: ["誘引点の形で樹冠の輪郭を設計できる", "血管や葉脈の生成にも使われる"],
  methods: {
    three: {
      lang: "ts",
      notes: "誘引点260個・歩幅0.21の空間占拠法の芯(growTree)。デモの樹木の描画はdemo.tsが組む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で誘引点へ枝先が伸びて枝分かれする成長の見た目を、枝の区画を順に現して近似する。誘引点260個のシミュレーション本体はデモ側最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on を出し、time にキーを打つ",
        "Cd に色、value に効果の強さが書かれる",
      ],
      notes: "グリッドの各点で誘引点へ枝先が伸びて枝分かれする成長の見た目を、枝の区画を順に現して近似する。誘引点260個のシミュレーション本体はデモ側Cdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
