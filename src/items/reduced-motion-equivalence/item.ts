/* 動きを減らす代替表現 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "reduced-motion-equivalence",
  cat: "uimotion",
  kind: "motion",
  order: 2160,
  title: "動きを減らす代替表現",
  aka: ["Reduced Motion Equivalence"],
  summary: "移動を抑えても、現れたことや順序が伝われば意味は失われない。デモでは移動の代わりに明るさだけが替わる様子として見せる。",
  loop: 4,
  uses: ["ui"],
  impressions: ["bold", "explanatory"],
  compare: { off: "大きな移動が必須", on: "移動を明るさの変化で代替" },
  values: ["loop 4s", "count 45 · freq 6", "cycles 4 / loop · amp 0.53", "#9d174d → #f9a8d4 → #60a5fa"],
};
export default meta;
