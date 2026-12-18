/* 軌跡のリボン(通った道を帯で残す) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "trail-ribbon",
  cat: "motion-physics",
  kind: "motion",
  order: 390,
  title: "軌跡のリボン(通った道を帯で残す)",
  aka: ["Trail Ribbon", "トレイル", "軌跡の帯"],
  summary: "動く物の通った道を帯として残すと、速さと曲がり方が一目で読める。過去の位置を時間さかのぼって並べ、古いほど細く薄くすると、軌跡のリボンになる。",
  loop: 6,
  uses: ["game", "film", "ui"],
  impressions: ["brisk", "dreamy"],
  compare: { off: "細い線だけの軌跡", on: "幅のある帯の軌跡" },
  values: ["帯 220 区間 · さかのぼる時間 1.8s", "幅 0.32m → 0 · 透明度 0.9 → 0", "進路 半径 1.35m / 6s · 上下 0.55m", "差し色 teal #3fd8c7"],
  related: ["flock-boids", "particle-sparks", "swarm-orbit-particles", "vortex-particles"]
};
export default meta;
