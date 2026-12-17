/* SMAAのパターン検出と面積計算 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "smaa-area-pattern",
  cat: "sampling",
  kind: "shader",
  order: 2070,
  title: "SMAAのパターン検出と面積計算",
  aka: ["Subpixel Morphological AA"],
  summary: "階段の並び方から元の直線の位置を推定し、各画素がどれだけ覆われるべきかを面積で求める。デモでは格子模様の板として、面積比の中間色で滑らかになる考え方をなぞらえる。",
  loop: 5,
  uses: ["diagram", "product"],
  impressions: ["explanatory", "bold"],
  compare: { off: "階段の形のまま残る", on: "面積比で混ざり直線らしくなる" },
  values: ["loop 5s", "count 94 · freq 7", "cycles 3 / loop · amp 0.2", "#3d405b → #81b29a → #f2cc8f"],
};
export default meta;
