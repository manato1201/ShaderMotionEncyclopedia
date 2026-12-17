/* 可変レートシェーディング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "variable-rate-shading",
  cat: "sampling",
  kind: "shader",
  order: 2290,
  title: "可変レートシェーディング",
  aka: ["Variable Rate Shading"],
  summary: "変化の少ない領域は粗く、細部の多い領域は細かく計算すると、見た目を保って負荷を下げられる。デモでは格子模様の板として、領域ごとに密度を割り当てる考え方をなぞらえる。",
  loop: 8,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "全画面を同じ密度で計算する", on: "領域ごとに密度を割り当てる" },
  values: ["loop 8s", "count 60 · freq 13", "cycles 1 / loop · amp 0.54", "#606c38 → #dda15e → #fefae0"],
};
export default meta;
