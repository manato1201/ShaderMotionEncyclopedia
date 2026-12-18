/* ソフトIK(伸び切りの緩和) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "soft-ik-extension-falloff",
  cat: "motion-blend",
  kind: "motion",
  order: 340,
  title: "ソフトIK(伸び切りの緩和)",
  aka: ["Soft IK"],
  summary: "腕がまっすぐになる瞬間のカクつきを、到達距離を事前に圧縮して緩めると、肘の曲がりが残ったまま滑らかに届く。手や足のIKで破綻を消す定番の工夫。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "伸び切る瞬間にカクつく", on: "伸び切る前に緩めて滑らかに届く" },
  values: ["loop 8s", "腕の長さ 1.52 m"],
};
export default meta;
