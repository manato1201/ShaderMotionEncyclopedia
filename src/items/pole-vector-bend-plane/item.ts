/* ポールベクターと屈曲平面 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pole-vector-bend-plane",
  cat: "constraints",
  kind: "motion",
  order: 2060,
  title: "ポールベクターと屈曲平面",
  aka: ["Pole Vector"],
  summary: "目標位置だけでは肘の向きが決まらないため、補助点を置いて曲がる方向を制御する。デモでは連なりの向きの変化を、補助点で曲がる方向を決める模式として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["tense", "explanatory"],
  compare: { off: "肘の向きが勝手に決まる", on: "補助点で曲がる向きを指定" },
  values: ["loop 4s", "count 47 · freq 8", "cycles 2 / loop · amp 0.43", "#334155 → #94a3b8 → #22d3ee"],
};
export default meta;
