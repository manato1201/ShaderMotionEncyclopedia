/* Loop細分割(三角形) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "loop-subdivision-triangles",
  cat: "geometryproc",
  kind: "shader",
  order: 2020,
  title: "Loop細分割(三角形)",
  aka: ["Loop Subdivision"],
  summary: "三角形メッシュの各辺に新頂点を置いて4分割し、価数に応じた重みで頂点を平均して滑らかにする。デモでは三角形の網が4倍ずつ細かくなり、稜線がなだらかになる様子として見せる。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "粗い三角形メッシュ", on: "細かく滑らかな三角形曲面" },
  values: ["loop 5s", "count 23 · freq 4", "cycles 2 / loop · amp 0.23", "#4361ee → #b8f1cc → #f72585"],
};
export default meta;
