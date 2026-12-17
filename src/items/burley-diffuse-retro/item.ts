/* バーレイ拡散と後方散乱 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "burley-diffuse-retro",
  cat: "lighting",
  kind: "shader",
  order: 2090,
  title: "バーレイ拡散と後方散乱",
  aka: ["Burley / Disney Diffuse"],
  summary: "粗い表面では光が来た方向へ戻りやすく、光源側から見る配置やかすめ角で拡散が持ち上がる。デモでは球の縁側とかすめ角の拡散の持ち上がりとして見せる。",
  loop: 6,
  uses: ["product", "diagram"],
  impressions: ["immersive", "soft"],
  compare: { off: "単調に暗くなる拡散", on: "後方散乱で持ち上がる拡散" },
  values: ["loop 6s", "count 24 · freq 6", "cycles 2 / loop · amp 0.35", "#a7f3d0 → #38bdf8 → #1e293b"],
};
export default meta;
