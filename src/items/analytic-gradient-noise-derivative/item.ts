/* ノイズの解析的微分 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "analytic-gradient-noise-derivative",
  cat: "procedural",
  kind: "shader",
  order: 2280,
  title: "ノイズの解析的微分",
  aka: ["Analytic Noise Derivatives"],
  summary: "法線が滑らかで正確になり、勾配を使った効果が安定する。デモでは正確で滑らかな法線として見せ、近似で荒れる法線との対比で原理が読めるようにする。",
  loop: 6,
  uses: ["product", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "近似で荒れる法線", on: "正確で滑らかな法線" },
  values: ["loop 6s", "count 45 · freq 12", "cycles 4 / loop · amp 0.48", "#9d4edd → #4cc9f0 → #f8f9fa"],
};
export default meta;
