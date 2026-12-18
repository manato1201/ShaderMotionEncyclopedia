/* 雲の縁が暗くなるパウダー効果 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "powder-effect-cloud-occlusion",
  cat: "shader-weather",
  kind: "shader",
  order: 260,
  title: "雲の縁が暗くなるパウダー効果",
  aka: ["Powder Effect"],
  summary: "光が雲に入った直後の領域では散乱して戻る光が少ないため、輪郭付近が暗くなる。太陽を背にした積雲で、太陽と反対側の縁と薄い尾が濃い青灰色に落ち、暖かく明るい中心部や太陽側の銀の縁と対比する様子を見せる。雲の立体感を出す陰影の近似として使われる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "縁まで一様に明るい", on: "太陽と反対の縁が暗く落ち中心が明るい" },
  values: ["loop 8s", "逆光の積雲", "縁の暗さ1.0"],
};
export default meta;
