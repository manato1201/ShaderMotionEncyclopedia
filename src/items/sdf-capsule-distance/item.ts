/* カプセルの距離関数 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-capsule-distance",
  cat: "sdf",
  kind: "shader",
  order: 2030,
  title: "カプセルの距離関数",
  aka: ["Capsule SDF"],
  summary: "最近点が線分の内側か端かで、円柱部と球部が自然につながる。デモでは同心円の板として、線分への等距離面の考え方をなぞらえる。",
  loop: 6,
  uses: ["diagram", "product"],
  impressions: ["calm", "soft"],
  compare: { off: "円柱と球を別々に継ぐ", on: "線分への距離で一続きになる" },
  values: ["loop 6s", "count 26 · freq 9", "cycles 3 / loop · amp 0.27", "#5f0f40 → #9a031e → #fb8b24"],
};
export default meta;
