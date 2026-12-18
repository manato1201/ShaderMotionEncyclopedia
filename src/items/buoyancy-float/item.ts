/* 浮力で浮く(喫水と揺れ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "buoyancy-float",
  cat: "motion-physics",
  kind: "motion",
  order: 40,
  title: "浮力で浮く(喫水と揺れ)",
  aka: ["Buoyancy", "浮力", "アルキメデスの原理"],
  summary: "水に浮く物体は、押しのけた水の重さと釣り合う深さまで沈む。密度比がそのまま沈む割合になり、落とすとその深さを中心に減衰しながら上下に揺れる。",
  loop: 6,
  uses: ["game", "diagram", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "密度比 1（全没して沈む演出）", on: "密度比 0.6 で浮く" },
  values: ["密度比 0.6 · 喫水 0.30 / 高さ 0.5", "揺れ周期 2.0s", "減衰 ζ 0.12", "浮力 = ρ·g·(沈んだ体積)"],
  related: ["gravity-drop", "wind-force-push", "friction-slide"]
};
export default meta;
