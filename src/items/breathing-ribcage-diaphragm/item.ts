/* 呼吸の胸郭と横隔膜の分担 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "breathing-ribcage-diaphragm",
  cat: "body",
  kind: "motion",
  order: 2130,
  title: "呼吸の胸郭と横隔膜の分担",
  aka: ["Ribcage and Diaphragm Breathing"],
  summary: "呼吸は胸だけでも腹だけでもなく、二つの動きの合計で容積を作る。デモでは波打つ面の上下を、横隔膜と胸郭による容積変化になぞらえた模式として見せる。",
  loop: 6,
  uses: ["film", "ui"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "胸だけが上下する", on: "横隔膜と胸郭が連動する" },
  values: ["loop 6s", "count 24 · freq 14", "cycles 1 / loop · amp 0.48", "#b388ff → #651fff → #84ffff"],
};
export default meta;
