/* フレネルゾーンプレート — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fresnel-zone-plate",
  cat: "optics",
  kind: "shader",
  order: 2110,
  title: "フレネルゾーンプレート",
  aka: ["Fresnel Zone Plate"],
  summary: "中心から位相が半周期ずれるごとに環帯を遮ると、残りの光が一点で強め合って集光する。デモでは環の板の先に明るい点が現れる様子として見せる。",
  loop: 5,
  uses: ["diagram", "product"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "集まらない光", on: "環帯で集まる光" },
  values: ["loop 5s", "count 48 · freq 5", "cycles 3 / loop · amp 0.45", "#e2e8f0 → #94a3b8 → #0f172a"],
};
export default meta;
