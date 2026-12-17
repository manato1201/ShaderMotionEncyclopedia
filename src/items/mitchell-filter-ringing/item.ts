/* ミッチェルフィルタとリンギング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "mitchell-filter-ringing",
  cat: "sampling",
  kind: "shader",
  order: 2200,
  title: "ミッチェルフィルタとリンギング",
  aka: ["Mitchell Filter"],
  summary: "重みに小さな負の部分を持たせると輪郭が締まるが、行き過ぎると輪郭脇に波が出る。デモでは曲線が山の脇でわずかに沈む形として見せる。",
  loop: 10,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "soft"],
  compare: { off: "ぼけて締まりのない輪郭", on: "締まるが脇に小さな波が出る" },
  values: ["loop 10s", "count 23 · freq 7", "cycles 4 / loop · amp 0.31", "#264653 → #e76f51 → #f4a261"],
};
export default meta;
