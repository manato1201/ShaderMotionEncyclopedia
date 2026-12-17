/* 表面に沿った距離による出現(測地距離) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "geodesic-surface-distance-reveal",
  cat: "reveal",
  kind: "shader",
  order: 2130,
  title: "表面に沿った距離による出現(測地距離)",
  aka: ["Geodesic Distance Reveal"],
  summary: "直線距離で広げると、壁の向こう側など表面では遠い場所にも出現が飛び火する。表面に沿った距離を使うと、出現は面を伝って回り込み、形のつながりに沿って進む。デモでは曲がった立体の表面を出現が回り込んで広がる様子として見せる。",
  loop: 6,
  uses: ["game", "product"],
  impressions: ["tense", "bold"],
  compare: { off: "直線距離で飛び火する出現", on: "表面を伝って広がる出現" },
  values: ["loop 6s", "count 30 · freq 11", "cycles 1 / loop · amp 0.24", "#606c38 → #dda15e → #283618"],
};
export default meta;
