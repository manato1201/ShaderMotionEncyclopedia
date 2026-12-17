/* シャドウアトラスの詰め込み — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shadow-atlas-packing",
  cat: "lighting",
  kind: "shader",
  order: 2430,
  title: "シャドウアトラスの詰め込み",
  aka: ["Shadow Atlas Packing"],
  summary: "光源ごとにテクスチャを持たず一枚へ詰めると、切り替えとメモリの無駄を減らせる。デモでは板が大小の区画に分かれ各区画が一光源分になる様子として見せる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "光源ごとに別テクスチャ", on: "一枚に詰めた区画" },
  values: ["loop 8s", "count 27 · freq 12", "cycles 2 / loop · amp 0.29", "#ffb703 → #023047 → #8ecae6"],
};
export default meta;
