/* スポットノイズ(核の形を散らす) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spot-noise",
  cat: "procedural",
  kind: "shader",
  order: 2040,
  title: "スポットノイズ(核の形を散らす)",
  aka: ["Spot Noise"],
  summary: "核の形が模様の性格を決め、配置の乱雑さが自然なばらつきを与える。デモでは核の形が散らばる面として見せ、均一な面との対比で原理が読めるようにする。",
  loop: 8,
  uses: ["product", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "均一な面", on: "核の形が散らばる面" },
  values: ["loop 8s", "count 37 · freq 4", "cycles 4 / loop · amp 0.34", "#9d4edd → #4cc9f0 → #f8f9fa"],
};
export default meta;
