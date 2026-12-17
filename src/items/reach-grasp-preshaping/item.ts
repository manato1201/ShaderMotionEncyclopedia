/* 掴む前に手の形が決まる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "reach-grasp-preshaping",
  cat: "body",
  kind: "motion",
  order: 2200,
  title: "掴む前に手の形が決まる",
  aka: ["Grasp Preshaping"],
  summary: "掴む形は触れてから作るのではなく、近づく間に用意される。デモでは放射の開閉として、指の開口が接触前に広がってから閉じる模式を見せる。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["soft", "calm"],
  compare: { off: "触れてから指を開く", on: "近づく間に開きが用意される" },
  values: ["loop 10s", "count 60 · freq 15", "cycles 4 / loop · amp 0.48", "#f4a261 → #264653 → #e9c46a"],
};
export default meta;
