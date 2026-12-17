/* チェレンコフ放射 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cherenkov-radiation",
  cat: "optics",
  kind: "shader",
  order: 2140,
  title: "チェレンコフ放射",
  aka: ["Cherenkov Radiation"],
  summary: "水中で光速を超えた荷電粒子は衝撃波のような円錐面で光を放ち、青く光って見える。デモでは粒子の後方に青い円錐が広がる様子として見せる。",
  loop: 6,
  uses: ["diagram", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "光を放たない粒子", on: "青い円錐を引く粒子" },
  values: ["loop 6s", "count 32 · freq 12", "cycles 1 / loop · amp 0.3", "#38bdf8 → #2563eb → #0f172a"],
};
export default meta;
