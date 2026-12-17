/* バイラテラルフィルタ(エッジ保持平滑化) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bilateral-edge-preserving-filter",
  cat: "screen",
  kind: "shader",
  order: 2200,
  title: "バイラテラルフィルタ(エッジ保持平滑化)",
  aka: ["Bilateral Filter"],
  summary: "同じ色の領域内では平均して滑らかにし、色の境目では混ぜないことで輪郭が残る。デモでは格子模様の板として、面の内側だけが均される考え方をなぞらえる。",
  loop: 10,
  uses: ["product", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "輪郭までぼけて滲む", on: "内側だけ滑らかで輪郭は残る" },
  values: ["loop 10s", "count 23 · freq 7", "cycles 4 / loop · amp 0.31", "#264653 → #e76f51 → #f4a261"],
};
export default meta;
