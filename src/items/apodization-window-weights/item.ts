/* 窓関数による重み付け — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "apodization-window-weights",
  cat: "array",
  kind: "motion",
  order: 2240,
  title: "窓関数による重み付け",
  aka: ["Apodization Window"],
  summary: "端を弱めると主の山は少し広がるが、脇の小さな山々が大きく減って読みやすくなる。デモでは重みの形と山の形が対応して変わる様子として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "脇の山が目立つ", on: "脇の山が抑えられる" },
  values: ["loop 4s", "count 24 · freq 3", "cycles 1 / loop · amp 0.2", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
