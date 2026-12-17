/* 色差信号とクロマサブサンプリング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ycbcr-chroma-subsampling",
  cat: "colorscience",
  kind: "shader",
  order: 2280,
  title: "色差信号とクロマサブサンプリング",
  aka: ["YCbCr Chroma Subsampling"],
  summary: "細かい明暗は残るが、細かい色の境目は滲む。デモでは格子模様の板として、明暗の細部と色の細部の残り方の違いをなぞらえる。",
  loop: 6,
  uses: ["ui", "product"],
  impressions: ["bold", "brisk"],
  compare: { off: "全成分を同じ解像度で持つ", on: "明暗は鋭く色だけ滲む" },
  values: ["loop 6s", "count 105 · freq 14", "cycles 4 / loop · amp 0.18", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
