/* ねじれボーンへの回転分散 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "twist-bone-distribution",
  cat: "deform",
  kind: "shader",
  order: 2250,
  title: "ねじれボーンへの回転分散",
  aka: ["Twist Bone Distribution"],
  summary: "前腕のねじれを複数の補助ボーンへ段階的に分散し、皮膚のねじれ潰れを和らげる。デモでは手首のねじれが前腕全体へなだらかに広がっていく様子として見せる。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "一箇所で潰れるねじれ", on: "分散して滑らかなねじれ" },
  values: ["loop 6s", "count 45 · freq 16", "cycles 4 / loop · amp 0.33", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
