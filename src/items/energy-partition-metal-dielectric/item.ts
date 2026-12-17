/* 金属と誘電体のエネルギー配分 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "energy-partition-metal-dielectric",
  cat: "lighting",
  kind: "shader",
  order: 2060,
  title: "金属と誘電体のエネルギー配分",
  aka: ["Metal-Dielectric Energy Partition"],
  summary: "同じ粗さでも金属は色のついた反射だけを持ち、誘電体は白い艶と色の拡散を分け合う。デモでは球の艶の色と下地の有無として見せる。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "拡散と鏡面が二重に明るい", on: "配分された金属と誘電体" },
  values: ["loop 6s", "count 32 · freq 12", "cycles 1 / loop · amp 0.3", "#fca5a5 → #fde68a → #14532d"],
};
export default meta;
