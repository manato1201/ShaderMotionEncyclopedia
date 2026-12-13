/* ぼけで焦点面からの距離を読む — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "blur-depth-cue",
  cat: "depth",
  kind: "motion",
  order: 1060,
  title: "ぼけで焦点面からの距離を読む",
  aka: ["Blur Depth Cue", "被写界深度のぼけ"],
  summary: "焦点の合った面から離れるほど、像は大きくぼける。ぼけの量が焦点面からの距離を表すので、合焦した一列を基準に前後の順序が読める。",
  loop: 8,
  uses: ["film", "product", "ui"],
  impressions: ["dreamy", "soft"],
  compare: { off: "全部くっきり", on: "焦点面から離れるほどぼかす" },
  values: ["7 体 · 間隔 1.7", "焦点が手前→奥→手前と往復", "ぼけ量 |i − 焦点| / 3", "周期 8s"],
  related: ["rack-focus", "depth-darkening", "foreground-frame-depth"],
};
export default meta;
