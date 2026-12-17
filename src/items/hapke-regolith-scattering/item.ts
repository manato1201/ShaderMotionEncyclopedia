/* ハプケのレゴリス散乱 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hapke-regolith-scattering",
  cat: "lighting",
  kind: "shader",
  order: 2110,
  title: "ハプケのレゴリス散乱",
  aka: ["Hapke Scattering Model"],
  summary: "月の砂のような粒状面では、光源と視線が重なる衝の配置で粒子の影が隠れて急に明るくなる。デモでは球面に明るい芯が現れる様子として見せる。",
  loop: 5,
  uses: ["diagram", "product"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "衝でも変わらない明るさ", on: "衝で急に明るくなる芯" },
  values: ["loop 5s", "count 48 · freq 5", "cycles 3 / loop · amp 0.45", "#e2e8f0 → #94a3b8 → #0f172a"],
};
export default meta;
