/* 切り返しで会話を組み立てる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shot-reverse-shot",
  cat: "camera",
  kind: "motion",
  order: 2080,
  title: "切り返しで会話を組み立てる",
  aka: ["Shot / Reverse Shot"],
  summary: "話す側と聞く側を交互に見せると、視線の向きが互いを指し合う。デモでは棒の列の強調の交代として、切り返しの往復の模式を見せる。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "一人だけが映り続ける", on: "二人が交互に映り視線が合う" },
  values: ["loop 6s", "count 28 · freq 4", "cycles 4 / loop · amp 0.18", "#a5d6a7 → #2e7d32 → #fff59d"],
};
export default meta;
