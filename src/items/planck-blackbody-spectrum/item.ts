/* プランクの黒体放射 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "planck-blackbody-spectrum",
  cat: "optics",
  kind: "shader",
  order: 2240,
  title: "プランクの黒体放射",
  aka: ["Planck Blackbody Radiation"],
  summary: "熱した物体は温度に応じた波長分布で光り、温度が上がるほどピークが短波長へ移って白くなる。デモでは球の色が赤から橙、白へ変わる様子として見せる。",
  loop: 5,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "温度によらない色", on: "温度で移る発光色" },
  values: ["loop 5s", "count 20 · freq 9", "cycles 3 / loop · amp 0.15", "#dc2626 → #f59e0b → #f8fafc"],
};
export default meta;
