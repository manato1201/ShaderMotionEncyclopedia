/* 全体像で空間の地図を渡す — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "establishing-shot-geography",
  cat: "camera",
  kind: "motion",
  order: 2120,
  title: "全体像で空間の地図を渡す",
  aka: ["Establishing Shot"],
  summary: "最初に全体を見せると、後の部分的な画がどこなのか分かる。デモでは要素が組み上がって全体の配置になる様子を、全体像を渡す模式として見せる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["tense", "explanatory"],
  compare: { off: "部分だけが示され場所が不明", on: "全体の後に部分が示される" },
  values: ["loop 5s", "count 18 · freq 12", "cycles 4 / loop · amp 0.42", "#f4a261 → #264653 → #e9c46a"],
};
export default meta;
