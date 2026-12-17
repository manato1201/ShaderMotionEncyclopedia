/* プリフィルタによる帯域制限 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "prefilter-bandlimiting",
  cat: "sampling",
  kind: "shader",
  order: 2020,
  title: "プリフィルタによる帯域制限",
  aka: ["Prefiltering / Bandlimiting"],
  summary: "画素より細かい模様は、点で拾う前にその画素が覆う範囲で平均すると正しい濃さになる。デモでは格子模様の板として、拾う前に平均して偽模様を防ぐ考え方をなぞらえる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "点で拾ってちらつく模様", on: "範囲で平均した滑らかな階調" },
  values: ["loop 5s", "count 29 · freq 8", "cycles 2 / loop · amp 0.25", "#0f4c5c → #2a9d8f → #e9c46a"],
};
export default meta;
