/* 閾値分布の均し(出現速度の一定化) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "mask-threshold-histogram-equalization",
  cat: "reveal",
  kind: "shader",
  order: 2010,
  title: "閾値分布の均し(出現速度の一定化)",
  aka: ["Threshold Histogram Equalization"],
  summary: "閾値場に偏りがあると、ある時間帯だけ一気に開き、別の時間帯はほとんど進まない。累積分布で値を引き直すと、進行度に対して開く面積が均される。デモでは偏った分布の板と均した板で、開いた面積の増え方の違いとして見せる。",
  loop: 4,
  uses: ["ui", "game"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "偏った速さで開く面", on: "一定の速さで開く面" },
  values: ["loop 4s", "count 12 · freq 3", "cycles 1 / loop · amp 0.15", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
