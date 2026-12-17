/* 画面微分による解析的アンチエイリアス — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "analytic-aa-fwidth",
  cat: "sampling",
  kind: "shader",
  order: 2220,
  title: "画面微分による解析的アンチエイリアス",
  aka: ["Analytic AA with fwidth"],
  summary: "模様が画素の中でどれだけ速く変わるかを測り、その分だけ境目を広げて混ぜるとちらつきが消える。デモでは格子模様の板として、変化速度に応じた幅で混ぜる考え方をなぞらえる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "硬い境目がちらつく", on: "変化速度に応じた幅で混ざる" },
  values: ["loop 5s", "count 49 · freq 4", "cycles 2 / loop · amp 0.45", "#0f4c5c → #2a9d8f → #e9c46a"],
};
export default meta;
