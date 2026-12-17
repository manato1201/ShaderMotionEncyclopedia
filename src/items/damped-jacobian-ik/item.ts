/* ヤコビアンIKのヌル空間二次タスク — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "damped-jacobian-ik",
  cat: "deform",
  kind: "shader",
  order: 2240,
  title: "ヤコビアンIKのヌル空間二次タスク",
  aka: ["Null-Space Projection IK"],
  summary: "末端位置を保つ主タスクの解へ、ヌル空間へ投影した二次タスクを加え、姿勢の好みや関節制限回避を同時に満たす。デモでは手先が目標に留まったまま、肘の向きだけが望ましい姿勢へ寄る様子として見せる。",
  loop: 5,
  uses: ["diagram", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "手先だけ合う姿勢", on: "手先を保って肘向きも整う姿勢" },
  values: ["loop 5s", "count 38 · freq 15", "cycles 3 / loop · amp 0.28", "#f2cc8f → #3d405b → #81b29a"],
};
export default meta;
