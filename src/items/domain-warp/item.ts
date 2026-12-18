/* ドメインワープ(大理石) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "domain-warp",
  cat: "shader-procedural",
  kind: "shader",
  order: 120,
  title: "ドメインワープ(大理石)",
  aka: ["Domain Warping", "座標の歪ませ", "大理石の模様", "流れる fBm"],
  summary: "fBm の値をそのまま色にする代わりに、fBm で作ったずれで座標を動かしてから、もう一度 fBm を取る。これを 2 段重ねると、模様が引き伸ばされて流れたような筋になり、大理石や煙のような見た目になる。",
  loop: 8,
  uses: ["product", "film", "game"],
  impressions: ["dreamy", "calm"],
  compare: { off: "fBm だけ", on: "fBm で座標を歪ませた fBm" },
  values: ["f = fbm(p + 2.0·r)", "fBm 4 オクターブ · scale 1.3", "漂い 半径 0.6 / 8s で 1 周"],
  related: ["voronoi-cells", "truchet-tiles", "flow-map", "curl-particles"]
};
export default meta;
