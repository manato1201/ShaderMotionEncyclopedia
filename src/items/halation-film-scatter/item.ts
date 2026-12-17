/* ハレーション(フィルム内の散乱) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "halation-film-scatter",
  cat: "screen",
  kind: "shader",
  order: 2130,
  title: "ハレーション(フィルム内の散乱)",
  aka: ["Halation"],
  summary: "強い光がフィルムの裏で反射して戻ると、明るい部分の周りに赤橙色の暈が広がる。デモでは同心円の板として、明部の周囲だけが暖色に滲む考え方をなぞらえる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "明部の周囲は素のまま", on: "赤みを帯びた暈が広がる" },
  values: ["loop 6s", "count 92 · freq 11", "cycles 1 / loop · amp 0.22", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
