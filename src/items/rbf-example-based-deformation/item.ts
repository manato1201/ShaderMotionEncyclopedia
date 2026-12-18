/* 作例から形を補間する変形(RBF) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rbf-example-based-deformation",
  cat: "motion-blend",
  kind: "motion",
  order: 270,
  title: "作例から形を補間する変形(RBF)",
  aka: ["Example-Based Deformation"],
  summary: "用意した作例ポーズとその形状を放射基底関数で補間すると、作例にない中間の形を推定できる。デモは同じ骨格の腕の作例3種(左=肘を深く曲げた、右=腕を伸ばした、奥=腕を上げた)を並べ、手前の大きな腕が重みで合成された中間のポーズと力こぶの膨らみを取る様子を見せる。",
  loop: 10,
  uses: ["ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "最近の作例ポーズへ跳ぶだけ", on: "作例の合成で中間のポーズを推定" },
  values: ["loop 10s", "作例ポーズ 3 種", "σ 0.85"],
};
export default meta;
