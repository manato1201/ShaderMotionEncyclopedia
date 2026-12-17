/* 距離に応じた持続時間の調整 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "duration-distance-scaling",
  cat: "uimotion",
  kind: "motion",
  order: 2060,
  title: "距離に応じた持続時間の調整",
  aka: ["Duration-Distance Scaling"],
  summary: "短い移動は短く、長い移動はやや長くかけることで、速すぎも遅すぎもしない読み取りやすさになる。デモでは棒の高さの違いを、距離と持続時間の対応になぞらえた模式として見せる。",
  loop: 4,
  uses: ["ui"],
  impressions: ["tense", "explanatory"],
  compare: { off: "距離によらず同じ時間", on: "距離に応じて緩やかに延長" },
  values: ["loop 4s", "count 47 · freq 8", "cycles 2 / loop · amp 0.43", "#334155 → #94a3b8 → #22d3ee"],
};
export default meta;
