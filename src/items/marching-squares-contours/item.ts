/* マーチングスクエア(等高線の抽出) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "marching-squares-contours",
  cat: "procedural",
  kind: "shader",
  order: 2580,
  title: "マーチングスクエア(等高線の抽出)",
  aka: ["Marching Squares"],
  summary: "滑らかな場から、島や鞍部を持つ等高線の模様が得られる。デモでは等高線として引かれた模様として見せ、濃淡だけの場との対比で原理が読めるようにする。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "濃淡だけの場", on: "等高線として引かれた模様" },
  values: ["loop 5s", "count 61 · freq 6", "cycles 4 / loop · amp 0.26", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
