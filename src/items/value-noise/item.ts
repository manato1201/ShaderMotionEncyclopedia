/* 値ノイズ(格子の乱数を補間) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "value-noise",
  cat: "shader-procedural",
  kind: "shader",
  order: 690,
  title: "値ノイズ(格子の乱数を補間)",
  aka: ["Value Noise", "バリューノイズ"],
  summary: "格子の隅ごとに乱数を置き、その間をなめらかな曲線で補間して雲のような濃淡を作る。乱数そのものは飛び飛びでも、補間のおかげで継ぎ目のない模様になる。",
  loop: 8,
  uses: ["game", "film", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "補間なし(格子ごとに乱数)", on: "なめらかに補間する" },
  values: ["scale 2.6", "補間 u = f²(3−2f)", "等高線 v = 0.5", "8s ループ"],
  related: ["perlin-gradient-noise", "simplex-noise", "voronoi-cells"]
};
export default meta;
