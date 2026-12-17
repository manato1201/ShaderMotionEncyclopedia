/* シャッター蓄積モーションブラー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "motion-blur-shutter-accumulation",
  cat: "screen",
  kind: "shader",
  order: 2050,
  title: "シャッター蓄積モーションブラー",
  aka: ["Shutter Accumulation Motion Blur"],
  summary: "シャッターが開いている間の光を全部受け止めるのと同じで、時刻の違う絵の平均がぼけになる。デモでは道を進む物体の軌跡として、露光区間の平均をなぞらえる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "一瞬を切り取った絵", on: "露光区間の平均で尾が付く" },
  values: ["loop 10s", "count 68 · freq 10", "cycles 1 / loop · amp 0.46", "#5f0f40 → #fb8b24 → #e36414"],
};
export default meta;
