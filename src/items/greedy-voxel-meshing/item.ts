/* ボクセルのグリーディメッシュ化 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "greedy-voxel-meshing",
  cat: "geometryproc",
  kind: "shader",
  order: 2190,
  title: "ボクセルのグリーディメッシュ化",
  aka: ["Greedy Meshing"],
  summary: "同じ向きで同じ材質のボクセル面を矩形へまとめ、面数を大幅に減らして描画する。デモでは小さな四角形の集まりが、大きな矩形へ次々に合体していく様子として見せる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "ボクセルごとの面", on: "矩形へ統合された面" },
  values: ["loop 8s", "count 62 · freq 7", "cycles 3 / loop · amp 0.28", "#f2cc8f → #3d405b → #81b29a"],
};
export default meta;
