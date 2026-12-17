/* 興奮性媒体(波面の伝播と不応期) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "excitable-media-wavefronts",
  cat: "procedural",
  kind: "shader",
  order: 2520,
  title: "興奮性媒体(波面の伝播と不応期)",
  aka: ["Excitable Media"],
  summary: "波面がぶつかると消滅し、切れた波面の端が渦を巻く。デモでは伝播し渦巻く波面として見せ、静止したマスの面との対比で原理が読めるようにする。",
  loop: 4,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "静止したマスの面", on: "伝播し渦巻く波面" },
  values: ["loop 4s", "count 19 · freq 4", "cycles 2 / loop · amp 0.34", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
