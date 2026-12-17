/* Catmull-Clark細分割曲面 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "catmull-clark-subdivision",
  cat: "geometryproc",
  kind: "shader",
  order: 2010,
  title: "Catmull-Clark細分割曲面",
  aka: ["Catmull-Clark Subdivision"],
  summary: "任意多角形に面点・辺点を置き、元の頂点を重み付き平均で更新する分割を繰り返して滑らかな極限曲面へ近づける。デモでは粗い箱状の格子が段階ごとに細かくなり、角が丸まって曲面へ近づく様子として見せる。",
  loop: 4,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "粗い制御格子", on: "細分割された滑らかな曲面" },
  values: ["loop 4s", "count 16 · freq 3", "cycles 1 / loop · amp 0.18", "#2ec4b6 → #f4f1de → #e07a5f"],
};
export default meta;
