/* 関節の冗長性と運動のばらつき — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "joint-redundancy-variability",
  cat: "body",
  kind: "motion",
  order: 2280,
  title: "関節の冗長性と運動のばらつき",
  aka: ["Motor Redundancy"],
  summary: "体は一つの正解の姿勢ではなく、条件を満たす姿勢の集まりから選んでいる。デモでは群れの配置の多様さとして、関節配置のばらつきの模式を見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["soft", "calm"],
  compare: { off: "姿勢が一通りに決まる", on: "先端が同じでも中間が変わる" },
  values: ["loop 6s", "count 28 · freq 5", "cycles 4 / loop · amp 0.54", "#f4a261 → #264653 → #e9c46a"],
};
export default meta;
