/* 補色混合の灰色化(中心を通る直線) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "complementary-color-mix-desaturation",
  cat: "interpolation",
  kind: "motion",
  order: 2210,
  title: "補色混合の灰色化(中心を通る直線)",
  aka: ["Complementary Color Desaturation"],
  summary: "明度のそろった向かい合う色同士の直線補間は中間で灰色へ沈むため、鮮やかさを保つには経路を迂回させる必要がある。デモでは赤とシアンの帯の中ほどで色が沈む板の模様として見せる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "両端だけ鮮やかな色", on: "中間で灰色に沈む混合" },
  values: ["loop 4s", "count 83 · freq 11", "cycles 1 / loop · amp 0.42", "#ff3b30 → #00c2c7 → #00e5ff"],
};
export default meta;
