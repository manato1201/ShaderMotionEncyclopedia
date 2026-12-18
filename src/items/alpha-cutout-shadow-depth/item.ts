/* 葉影の切り抜き(アルファテスト影) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "alpha-cutout-shadow-depth",
  cat: "shader-light",
  kind: "shader",
  order: 10,
  title: "葉影の切り抜き(アルファテスト影)",
  aka: ["Alpha-Tested Shadow Depth"],
  summary: "板ポリゴンの葉は、影深度でもテクスチャのアルファで切り抜かないと四角い板の影になる。木陰の地面に落ちる影で、葉形に切り抜いた影と板のままの影を比べる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "四角い板のままの影", on: "葉の形に切り抜いた影" },
  values: ["loop 8s", "葉カード 72 枚", "alphaTest 0.50(影深度)", "梢の揺れ ±2°"],
};
export default meta;
