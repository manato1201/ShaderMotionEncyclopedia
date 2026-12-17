/* スキニングウェイトの分布 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "skinning-weight-falloff",
  cat: "constraints",
  kind: "motion",
  order: 2180,
  title: "スキニングウェイトの分布",
  aka: ["Skinning Weight Falloff"],
  summary: "影響が滑らかに移り変わることで、関節を曲げても表面に段差や折れ目が出ない。デモでは影響の強さがグラデーションとして移る様子として見せる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "影響が急に切り替わり段差が出る", on: "影響が滑らかに移り変わる" },
  values: ["loop 8s", "count 66 · freq 9", "cycles 3 / loop · amp 0.28", "#7c3aed → #c4b5fd → #fb7185"],
};
export default meta;
