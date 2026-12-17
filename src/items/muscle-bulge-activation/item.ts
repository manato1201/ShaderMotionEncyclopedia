/* 筋肉の膨らみ連動 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "muscle-bulge-activation",
  cat: "constraints",
  kind: "motion",
  order: 2160,
  title: "筋肉の膨らみ連動",
  aka: ["Muscle Bulge"],
  summary: "肘を曲げるほど力こぶが膨らむことで、力の入り方が形から読み取れる。デモでは球面の模様の切り替わりを筋肉の膨らみの模式として見せ、曲げとの連動は考え方として示す。",
  loop: 4,
  uses: ["game", "diagram"],
  impressions: ["bold", "explanatory"],
  compare: { off: "曲げても形が変わらない", on: "曲げに応じて筋肉が膨らむ" },
  values: ["loop 4s", "count 45 · freq 6", "cycles 4 / loop · amp 0.53", "#9d174d → #f9a8d4 → #60a5fa"],
};
export default meta;
