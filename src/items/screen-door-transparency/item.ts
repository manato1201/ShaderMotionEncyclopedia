/* ディザ半透明(スクリーンドア) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "screen-door-transparency",
  cat: "shader-light",
  kind: "shader",
  order: 1280,
  title: "ディザ半透明(スクリーンドア)",
  aka: ["Screen Door Transparency", "網戸半透明", "ディザで透かす"],
  summary: "半透明の代わりに、画素ごとにベイヤーのしきい値で描く・描かないを決めて透けて見せる。深度を書いたまま透かせるので、半透明の描画順の問題が起きず、カメラが近づいた物のフェードに使える。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["explanatory", "soft"],
  compare: { off: "不透明の人物", on: "網目状に透ける人物" },
  values: ["ベイヤー 4 × 4", "不透明度 0.18〜0.82 を往復", "深度は書く", "amount 1.0"],
  related: ["ordered-dither", "temporal-dither-transparency", "stochastic-alpha-hash", "alpha-test-cutout"],
};
export default meta;
