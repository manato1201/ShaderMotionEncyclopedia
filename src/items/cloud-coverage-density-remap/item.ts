/* 雲の被覆率リマップ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cloud-coverage-density-remap",
  cat: "volumetrics",
  kind: "shader",
  order: 2140,
  title: "雲の被覆率リマップ",
  aka: ["Coverage Remap"],
  summary: "被覆率リマップはノイズ場の値を閾値で切り直して0から1へ引き伸ばし、雲が空を占める割合を調整しやすくする。デモではパラメータで雲の量だけが増減する様子として見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "閾値だけでは濃さも一緒に変わる", on: "量を変えても密度の上限が保たれる" },
  values: ["loop 5s", "count 39 · freq 9", "cycles 1 / loop · amp 0.495", "#3a0ca3 → #4361ee → #4cc9f0"],
};
export default meta;
