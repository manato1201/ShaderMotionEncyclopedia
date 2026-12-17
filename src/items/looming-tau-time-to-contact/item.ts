/* 迫る物の膨張率と到達までの時間 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "looming-tau-time-to-contact",
  cat: "depth",
  kind: "motion",
  order: 2110,
  title: "迫る物の膨張率と到達までの時間",
  aka: ["Looming and Tau"],
  summary: "像の大きさとその増える速さの比は、到達までの時間に直接対応する。実物の大きさや距離が分からなくても、避ける判断の材料になる。デモでは膨張していく形と、膨張率から読める残り時間の帯として見せる。",
  loop: 4,
  uses: ["diagram", "ui"],
  impressions: ["bold", "immersive"],
  compare: { off: "大きさだけが見える接近", on: "膨張率で時間が読める接近" },
  values: ["loop 4s", "count 54 · freq 5", "cycles 3 / loop · amp 0.15", "#ef476f → #ffd166 → #118ab2"],
};
export default meta;
