/* 上方光源の仮定 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "light-from-above-assumption",
  cat: "depth",
  kind: "motion",
  order: 2200,
  title: "上方光源の仮定",
  aka: ["Light-from-Above Assumption"],
  summary: "同じ明暗の模様でも、上方が明るければ凸、下方が明るければ凹と読まれやすい。絵を上下反転すると凹凸の読みも反転することが知られている。デモでは上下を反転すると凹凸が入れ替わる明暗の模様として見せる。",
  loop: 10,
  uses: ["film", "diagram"],
  impressions: ["soft", "calm"],
  compare: { off: "仮定に合わない陰影", on: "上方光源で読める陰影" },
  values: ["loop 10s", "count 54 · freq 4", "cycles 4 / loop · amp 0.555", "#7209b7 → #4cc9f0 → #f72585"],
};
export default meta;
