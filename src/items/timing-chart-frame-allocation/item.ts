/* タイミング配分(詰まりと開き) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "timing-chart-frame-allocation",
  cat: "motion-basic",
  kind: "motion",
  order: 290,
  title: "タイミング配分(詰まりと開き)",
  aka: ["タイミングチャート"],
  summary: "同じ姿勢の列でもコマ数の配分で、詰まった所はゆっくり、開いた所は速く見える。跳ねるボールの頂点で詰めて落下で開くと、重さと勢いが生まれる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "等速の上下(配分なし)", on: "頂点で詰まり、落下で開く" },
  values: ["loop 4s", "2 回跳ねる", "残像 9 個"],
};
export default meta;
