/* サーフェル放射キャッシュ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "surfel-radiance-cache",
  cat: "lighting",
  kind: "shader",
  order: 2790,
  title: "サーフェル放射キャッシュ",
  aka: ["Surfel Radiance Cache"],
  summary: "面に沿った円盤は遮蔽物の裏側へ光を漏らしにくく、動く光にも少しずつ更新して追随できる。デモでは面上の円盤の色が周囲へ広がる様子として見せる。",
  loop: 8,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "面に蓄えのない間接光", on: "円盤に蓄えた放射" },
  values: ["loop 8s", "count 85 · freq 8", "cycles 1 / loop · amp 0.38", "#f72585 → #4361ee → #4cc9f0"],
};
export default meta;
