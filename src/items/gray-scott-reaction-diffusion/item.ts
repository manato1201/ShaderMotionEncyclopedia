/* 反応拡散(グレイ・スコット系) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gray-scott-reaction-diffusion",
  cat: "procedural",
  kind: "shader",
  order: 2300,
  title: "反応拡散(グレイ・スコット系)",
  aka: ["Gray-Scott Reaction-Diffusion"],
  summary: "均一な状態から斑点が分裂・増殖し、パラメータ次第で縞や迷路状になる。デモでは自発的に生じる斑点と縞として見せ、均一な濃度との対比で原理が読めるようにする。",
  loop: 8,
  uses: ["product", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "均一な濃度", on: "自発的に生じる斑点と縞" },
  values: ["loop 8s", "count 25 · freq 6", "cycles 4 / loop · amp 0.48", "#9d4edd → #4cc9f0 → #f8f9fa"],
};
export default meta;
