/* 群れの鳥(向きをそろえて回る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "flock-boids",
  cat: "motion-physics",
  kind: "motion",
  order: 140,
  title: "群れの鳥(向きをそろえて回る)",
  aka: ["Flock Boids", "ボイド", "群れの飛行"],
  summary: "鳥の群れは、中心の進路に合わせて全員が同じ向きを向き、間隔を保ちながら進む。進路の接線へ円錐の向きをそろえ、群れの広がりを絞ると、統率の取れた群れに見える。",
  loop: 8,
  uses: ["game", "film", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "散らばって向きは固定", on: "向きをそろえた群れ" },
  values: ["鳥 180 羽 · 進路 半径 1.15m / 8s", "群れの広がり 0.55 倍 · 体長 0.24m", "上下のうねり 0.35m · 羽ばたき風の上下動", "差し色 teal #3fd8c7"],
  related: ["swarm-orbit-particles", "particle-leaves", "trail-ribbon", "curl-particles"]
};
export default meta;
