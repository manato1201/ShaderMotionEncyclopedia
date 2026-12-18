/* タイムリマップ(スローと早送り) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "time-remapping-curve",
  cat: "motion-special",
  kind: "motion",
  order: 220,
  title: "タイムリマップ(スローと早送り)",
  aka: ["Time Remapping Curve"],
  summary: "再生時刻を素材時刻へ写す曲線で、止める・戻す・飛ばすを一つの写像で表せる。デモは跳ねるボールが着地直前でほぼ止まり、早送りと巻き戻しを経て戻る。",
  loop: 4,
  uses: ["diagram", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "時刻がそのまま流れる", on: "写像で進み方が形作られる" },
  values: ["loop 4s", "スロー 0.12 倍", "早送り 2.6 倍 · 巻き戻し -0.58 倍 · 最後 2.75 倍"],
};
export default meta;
