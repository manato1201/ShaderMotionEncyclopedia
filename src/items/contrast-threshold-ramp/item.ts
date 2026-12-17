/* 明度差を閾値まで上げる出現 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "contrast-threshold-ramp",
  cat: "reveal",
  kind: "shader",
  order: 2240,
  title: "明度差を閾値まで上げる出現",
  aka: ["Contrast Threshold Ramp"],
  summary: "明度差が小さい間は形が背景に溶け、差が閾値を越えると急に輪郭が読めるようになる。この立ち上がりの瞬間が出現の山場になる。デモでは背景に溶けた形が明度差の増加で立ち上がる板として見せる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "最初から差が大きい形", on: "閾値を越えて立ち上がる形" },
  values: ["loop 8s", "count 60 · freq 16", "cycles 4 / loop · amp 0.285", "#06d6a0 → #118ab2 → #073b4c"],
};
export default meta;
