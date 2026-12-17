/* メディアンフィルタ(インパルス除去) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "median-impulse-filter",
  cat: "screen",
  kind: "shader",
  order: 2220,
  title: "メディアンフィルタ(インパルス除去)",
  aka: ["Median Filter"],
  summary: "点状のノイズは近傍の中央値に置き換えると消えるが、輪郭は平均ほど滲まない。デモでは点の格子の板として、孤立した点だけが消える考え方をなぞらえる。",
  loop: 5,
  uses: ["game", "product"],
  impressions: ["explanatory", "dreamy"],
  compare: { off: "点状ノイズが散らばる", on: "飛び値だけが消える" },
  values: ["loop 5s", "count 49 · freq 4", "cycles 2 / loop · amp 0.45", "#0f4c5c → #2a9d8f → #e9c46a"],
};
export default meta;
