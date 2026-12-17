/* モーメントシャドウマップ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "moment-shadow-maps",
  cat: "lighting",
  kind: "shader",
  order: 2340,
  title: "モーメントシャドウマップ",
  aka: ["Moment Shadow Maps"],
  summary: "四次までのモーメントを保存して深度分布を近似し、ぼかせる影地図で光漏れを減らす。デモでは分布の山の形から影の濃さが決まる棒の並びとして見せる。",
  loop: 10,
  uses: ["product", "film"],
  impressions: ["dreamy", "soft"],
  compare: { off: "分布を粗く近似した影", on: "分布の形まで持つ影" },
  values: ["loop 10s", "count 44 · freq 9", "cycles 1 / loop · amp 0.46", "#cdb4db → #3a0ca3 → #ffc8dd"],
};
export default meta;
