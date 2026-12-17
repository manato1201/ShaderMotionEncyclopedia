/* ガースナー波の水平変位と急峻さ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gerstner-wave-horizontal-displacement",
  cat: "flow",
  kind: "shader",
  order: 2240,
  title: "ガースナー波の水平変位と急峻さ",
  aka: ["Gerstner Waves"],
  summary: "ガースナー波は頂点を円運動させることで波頭に頂点を集め、サイン波では作れない尖った峰と平らな谷を作る。デモでは峰が尖り谷が広がる水面として見せる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "上下だけでは峰が丸い", on: "水平変位で峰が尖る" },
  values: ["loop 8s", "count 88 · freq 16", "cycles 4 / loop · amp 0.405", "#14213d → #3a86ff → #caf0f8"],
};
export default meta;
