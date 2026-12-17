/* コマ収差 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "coma-aberration-lens",
  cat: "optics",
  kind: "shader",
  order: 2260,
  title: "コマ収差",
  aka: ["Coma Aberration"],
  summary: "画面の周辺では点が尾を引いた形になり、中心から離れるほど大きくなる。デモでは点の像が周辺で彗星状に伸びる様子として見せる。",
  loop: 8,
  uses: ["diagram", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "周辺でも丸い点像", on: "尾を引く点像" },
  values: ["loop 8s", "count 36 · freq 8", "cycles 1 / loop · amp 0.25", "#ff8a80 → #ffd1dc → #334155"],
};
export default meta;
