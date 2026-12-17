/* 両端固定ロープのFABRIK — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fabrik-rope-ik",
  cat: "physics",
  kind: "motion",
  order: 2260,
  title: "両端固定ロープのFABRIK",
  aka: ["FABRIK for Pinned Rope"],
  summary: "角度ではなく位置を直接直すため、両端を留めたロープでも節の長さを保った姿勢が得られる。デモでは両端が固定されたまま列全体が引き直される様子として見せる。",
  loop: 6,
  uses: ["ui", "product"],
  impressions: ["soft", "calm"],
  compare: { off: "片端だけ固定して解く", on: "両端を固定して解く" },
  values: ["loop 6s", "count 72 · freq 10", "cycles 1 / loop · amp 0.25", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
