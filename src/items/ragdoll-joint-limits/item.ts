/* ラグドールの関節制限 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ragdoll-joint-limits",
  cat: "physics",
  kind: "motion",
  order: 2270,
  title: "ラグドールの関節制限",
  aka: ["Ragdoll Joint Limits"],
  summary: "関節が制限の端で止まるため、腕や脚が逆向きに折れる不自然な姿勢を防げる。デモでは倒れる人形の関節が制限の範囲内で止まる様子として見せる。",
  loop: 10,
  uses: ["film", "diagram"],
  impressions: ["tense", "explanatory"],
  compare: { off: "関節が逆向きに折れる", on: "可動域の端で止まる" },
  values: ["loop 10s", "count 90 · freq 12", "cycles 4 / loop · amp 0.5", "#ff7b00 → #ffea00 → #0077b6"],
};
export default meta;
