/* インスタントラジオシティ(VPL) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "instant-radiosity-vpl",
  cat: "lighting",
  kind: "shader",
  order: 2690,
  title: "インスタントラジオシティ(VPL)",
  aka: ["Instant Radiosity"],
  summary: "跳ね返った場所を小さな光源とみなせば、通常の直接光計算の繰り返しで間接光を近似できる。デモでは面上の点が周囲を照らす様子として見せる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "跳ね返り光なし", on: "仮想光源が照らす間接光" },
  values: ["loop 8s", "count 95 · freq 14", "cycles 3 / loop · amp 0.48", "#ffb703 → #023047 → #8ecae6"],
};
export default meta;
