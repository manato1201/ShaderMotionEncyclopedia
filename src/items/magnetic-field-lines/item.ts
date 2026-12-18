/* 磁力線(双極子の場の線) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "magnetic-field-lines",
  cat: "shader-sf",
  kind: "shader",
  order: 220,
  title: "磁力線(双極子の場の線)",
  aka: ["Magnetic Field Lines", "磁力線", "双極子場"],
  summary: "棒磁石の磁力線は、北極から出て南極へ戻る閉じた曲線の束になる。双極子の式 r = L sin²θ で線の形を決め、明るさの波を流すと、場の向きまで読める。",
  loop: 8,
  uses: ["diagram", "ui", "film"],
  impressions: ["explanatory", "tense"],
  compare: { off: "中心から放射状の直線", on: "極へ戻る閉じた曲線" },
  values: ["線 24 本 × 48 区間 = 1152", "r = L sin²θ · L 0.55〜1.35m", "明るさの波 4s で 1 周", "差し色 coral #ff6f61"],
  related: ["flow-field-lines", "wind-streaks", "swarm-orbit-particles", "vortex-particles"]
};
export default meta;
