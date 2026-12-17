/* ベックマン分布の微小面 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "beckmann-ndf",
  cat: "lighting",
  kind: "shader",
  order: 2020,
  title: "ベックマン分布の微小面",
  aka: ["Beckmann NDF"],
  summary: "微小面の傾き分布にガウス型を使うと、ハイライトは中心に集まり裾が急に消える。デモでは球の艶の裾の切れ方として見せる。",
  loop: 8,
  uses: ["diagram", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "裾の長い艶", on: "裾の速く切れる艶" },
  values: ["loop 8s", "count 36 · freq 8", "cycles 1 / loop · amp 0.25", "#ff8a80 → #ffd1dc → #334155"],
};
export default meta;
