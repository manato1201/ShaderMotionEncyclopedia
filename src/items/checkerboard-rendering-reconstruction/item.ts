/* チェッカーボード描画と再構成 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "checkerboard-rendering-reconstruction",
  cat: "sampling",
  kind: "shader",
  order: 2270,
  title: "チェッカーボード描画と再構成",
  aka: ["Checkerboard Rendering"],
  summary: "描く画素を市松に半分へ減らし、欠けた画素を周囲と前フレームから補うと負荷と解像度の釣り合いが取れる。デモでは市松模様が入れ替わる板として、描く画素の交代と再構成をなぞらえる。",
  loop: 5,
  uses: ["diagram", "product"],
  impressions: ["explanatory", "bold"],
  compare: { off: "全画素を毎回描く", on: "半分を描き残りを再構成する" },
  values: ["loop 5s", "count 34 · freq 3", "cycles 3 / loop · amp 0.4", "#3d405b → #81b29a → #f2cc8f"],
};
export default meta;
