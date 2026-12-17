/* 等方リメッシュ(辺操作) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "isotropic-remeshing-edge-operations",
  cat: "geometryproc",
  kind: "shader",
  order: 2080,
  title: "等方リメッシュ(辺操作)",
  aka: ["Isotropic Remeshing"],
  summary: "目標辺長に対して辺の分割・崩壊・反転と頂点移動を繰り返し、辺長と三角形の形を均一にそろえる。デモではばらばらだった三角形が、ほぼ同じ大きさの正三角形に近い網へ整う様子として見せる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "辺長のばらついた網", on: "均一な辺長の網" },
  values: ["loop 6s", "count 65 · freq 10", "cycles 4 / loop · amp 0.53", "#606c38 → #dda15e → #fefae0"],
};
export default meta;
