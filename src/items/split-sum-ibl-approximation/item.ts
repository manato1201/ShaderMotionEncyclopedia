/* スプリットサム近似 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "split-sum-ibl-approximation",
  cat: "lighting",
  kind: "shader",
  order: 2240,
  title: "スプリットサム近似",
  aka: ["Split-Sum Approximation"],
  summary: "粗さごとの環境のぼけと、角度と粗さで決まるBRDFの積分を分けて事前計算すると、実行時は二回の参照で済む。デモでは球の反射が粗さでぼける様子として見せる。",
  loop: 5,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "毎回積分する重い反射", on: "二回の参照で済む反射" },
  values: ["loop 5s", "count 20 · freq 9", "cycles 3 / loop · amp 0.15", "#fca5a5 → #fde68a → #14532d"],
};
export default meta;
