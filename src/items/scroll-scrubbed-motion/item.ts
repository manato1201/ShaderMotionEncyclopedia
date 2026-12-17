/* スクロール連動の擦り合わせ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "scroll-scrubbed-motion",
  cat: "uimotion",
  kind: "motion",
  order: 2270,
  title: "スクロール連動の擦り合わせ",
  aka: ["Scroll-Scrubbed Motion"],
  summary: "送る量に応じて場面が進み、戻せば逆再生されるため、読む速度に合わせた演出になる。デモでは経路を進む主体をスクロールによる進行の模式として見せ、戻したときの逆再生は考え方として示す。",
  loop: 5,
  uses: ["ui", "product"],
  impressions: ["soft", "explanatory"],
  compare: { off: "時間で勝手に進む", on: "スクロール量に進行が追従" },
  values: ["loop 5s", "count 50 · freq 5", "cycles 3 / loop · amp 0.28", "#7c3aed → #c4b5fd → #fb7185"],
};
export default meta;
