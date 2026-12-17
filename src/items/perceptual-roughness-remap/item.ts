/* 知覚粗さの二乗リマップ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "perceptual-roughness-remap",
  cat: "lighting",
  kind: "shader",
  order: 2290,
  title: "知覚粗さの二乗リマップ",
  aka: ["Perceptual Roughness Remapping"],
  summary: "分布のαをそのままつまみにすると低粗さ側の変化が急すぎるため、二乗の写像で知覚的に均す。デモでは棒の列の高さを艶の広がりに見立て、つまみに対して均等に変わる様子として見せる。",
  loop: 4,
  uses: ["diagram", "product"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "低粗さで急変する艶", on: "均等に変わる艶" },
  values: ["loop 4s", "count 64 · freq 4", "cycles 4 / loop · amp 0.5", "#e2e8f0 → #94a3b8 → #0f172a"],
};
export default meta;
