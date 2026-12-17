/* スイング・ツイスト分解補間(傾きとねじれを分ける) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "swing-twist-decomposition-interpolation",
  cat: "interpolation",
  kind: "motion",
  order: 2190,
  title: "スイング・ツイスト分解補間(傾きとねじれを分ける)",
  aka: ["Swing-Twist Decomposition"],
  summary: "傾きとねじれを分けて混ぜると、ねじれだけを弱めるような成分ごとの調整ができる。デモでは傾きながらねじれ具合だけが変わる関節の列として見せる。",
  loop: 8,
  uses: ["diagram", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "成分が混ざって調整できない", on: "傾きとねじれを別々に調整" },
  values: ["loop 8s", "count 69 · freq 5", "cycles 3 / loop · amp 0.32", "#7209b7 → #f72585 → #4cc9f0"],
};
export default meta;
