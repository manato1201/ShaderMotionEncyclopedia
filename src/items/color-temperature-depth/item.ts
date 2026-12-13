/* 色温度で前後を分ける(暖色は手前) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "color-temperature-depth",
  cat: "depth",
  kind: "motion",
  order: 1070,
  title: "色温度で前後を分ける(暖色は手前)",
  aka: ["Color Temperature Depth", "暖色前進・寒色後退"],
  summary: "暖かい色は手前へ、冷たい色は奥へ退いて見える。同じ形の列を暖色から寒色へ段階的に変えると、明度をそろえたままでも前後の順序が読める。",
  loop: 8,
  uses: ["film", "ui", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "全部同じ色温度", on: "手前は暖色・奥は寒色" },
  values: ["7 体 · 間隔 1.7", "色温度の目安 3200K → 7500K", "暖色 #ffb056 → 寒色 #6fb7ff", "明度はほぼそろえる"],
  related: ["depth-darkening", "aerial-perspective", "atmospheric-haze-layers"],
};
export default meta;
