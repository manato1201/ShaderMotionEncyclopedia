/* 熱波のゆらぎ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "heat-haze",
  cat: "shader-weather",
  kind: "shader",
  order: 140,
  title: "熱波のゆらぎ",
  aka: ["Heat Haze", "陽炎", "かげろう"],
  summary: "熱い地面の上の景色を、上昇するノイズで横にずらして描く。地平線近くの建物や山の輪郭だけが揺れて見えるので、真夏のアスファルトの陽炎になる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["immersive", "calm"],
  compare: { off: "揺れない景色", on: "地平線がゆらゆら揺れる" },
  values: ["loop 6s", "ゆらぎの強さ strength 0.03", "上昇 3 cycles/loop", "効くのは地平線の上下", "空は青のグラデーション・路面は暗灰色"],
  related: ["smoke-rise", "waterfall-sheet", "dissolve"]
};
export default meta;
