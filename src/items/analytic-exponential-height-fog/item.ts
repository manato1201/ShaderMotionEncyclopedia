/* 高度霧(谷に溜まる霧) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "analytic-exponential-height-fog",
  cat: "shader-weather",
  kind: "shader",
  order: 20,
  title: "高度霧(谷に溜まる霧)",
  aka: ["Analytic Height Fog"],
  summary: "霧の密度が高度とともに指数的に減るため、谷底には霧が溜まり、山頂や塔の上部だけが晴れて見える。朝の山並みや雲海の表現に使う。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["calm", "immersive"],
  compare: { off: "一様な霧で山頂まで霞む", on: "谷に溜まり山頂は晴れる" },
  values: ["loop 5s", "霧の上面 y 1.45", "濃さ exp(−h/0.62)", "塔の灯り y 3.02"],
};
export default meta;
