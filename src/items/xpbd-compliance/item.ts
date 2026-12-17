/* XPBDのコンプライアンス — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "xpbd-compliance",
  cat: "physics",
  kind: "motion",
  order: 2180,
  title: "XPBDのコンプライアンス",
  aka: ["XPBD Compliance"],
  summary: "柔らかさを物理量として持つため、刻みを変えても同じ硬さの挙動が保たれやすくなる。デモでは刻みを変えても伸び量がそろう様子として見せる。",
  loop: 6,
  uses: ["film", "product"],
  impressions: ["soft", "calm"],
  compare: { off: "刻みで硬さが変わる", on: "刻みによらず硬さがそろいやすい" },
  values: ["loop 6s", "count 72 · freq 10", "cycles 1 / loop · amp 0.25", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
