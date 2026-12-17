/* TCBスプライン(張力・連続性・偏り) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "kochanek-bartels-tcb-spline",
  cat: "interpolation",
  kind: "motion",
  order: 2040,
  title: "TCBスプライン(張力・連続性・偏り)",
  aka: ["Kochanek-Bartels Spline"],
  summary: "張力で緩み、連続性で折れ、偏りで前後どちらへ寄るかを分けて調整できる。デモでは同じ点列でも張りと偏りで形が変わる軌跡として見せる。",
  loop: 8,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "係数なしの自動接線", on: "張りと偏りを分けて調整" },
  values: ["loop 8s", "count 37 · freq 12", "cycles 4 / loop · amp 0.33", "#2a9d8f → #e9c46a → #e76f51"],
};
export default meta;
