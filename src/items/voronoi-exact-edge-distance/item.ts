/* ボロノイ境界までの正確な距離 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "voronoi-exact-edge-distance",
  cat: "procedural",
  kind: "shader",
  order: 2190,
  title: "ボロノイ境界までの正確な距離",
  aka: ["Exact Voronoi Edge Distance"],
  summary: "境界からの距離が正確に測れるため、一定幅の境界線や丸みのある縁が作れる。デモでは一定幅に引ける境界線として見せ、幅の不均一な境界線との対比で原理が読めるようにする。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "幅の不均一な境界線", on: "一定幅に引ける境界線" },
  values: ["loop 8s", "count 62 · freq 9", "cycles 3 / loop · amp 0.37", "#606c38 → #dda15e → #283618"],
};
export default meta;
