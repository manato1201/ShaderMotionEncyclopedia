/* Abney効果 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "abney-hue-shift",
  cat: "colorscience",
  kind: "shader",
  order: 2220,
  title: "Abney効果",
  aka: ["Abney Effect"],
  summary: "青などでは淡くなるにつれて紫や緑へ寄って見えることがある。デモでは勾配の板として、白へ向かう途中の色相の寄りをなぞらえる。",
  loop: 5,
  uses: ["ui", "product"],
  impressions: ["bold", "brisk"],
  compare: { off: "白を混ぜても色相は保たれると思う", on: "淡くなる途中で色相が寄る" },
  values: ["loop 5s", "count 63 · freq 10", "cycles 2 / loop · amp 0.315", "#3d405b → #81b29a → #f2cc8f"],
};
export default meta;
