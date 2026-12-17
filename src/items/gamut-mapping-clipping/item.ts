/* 色域マッピングとクリッピング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gamut-mapping-clipping",
  cat: "colorscience",
  kind: "shader",
  order: 2080,
  title: "色域マッピングとクリッピング",
  aka: ["Gamut Mapping vs Clipping"],
  summary: "クリッピングは鮮やかなグラデーションの階調を潰し色相もずらす。デモでは勾配の板として、域外の色の写し方の違いをなぞらえる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "切られて平坦になり色相がずれる", on: "圧縮されて階調や色相を残しやすい" },
  values: ["loop 6s", "count 61 · freq 10", "cycles 4 / loop · amp 0.495", "#14213d → #fca311 → #e5e5e5"],
};
export default meta;
