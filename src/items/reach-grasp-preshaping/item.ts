/* 掴む前に手の形が決まる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "reach-grasp-preshaping",
  cat: "motion-character",
  kind: "motion",
  order: 260,
  title: "掴む前に手の形が決まる",
  aka: ["Grasp Preshaping"],
  summary: "掴む形は触れてから作るのではなく、近づく間に用意される。リンゴへ近づく間に指の開きが用意される様子と、閉じたまま触れてリンゴを揺らす場合を比べる。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["soft", "calm"],
  compare: { off: "閉じたまま触れてから開く", on: "近づく間に指の開きが用意される" },
  values: ["loop 10s", "指の開口 最大 0.95m", "リンゴ直径 0.68m", "接触前に開口が最大"],
};
export default meta;
