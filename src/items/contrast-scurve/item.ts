/* コントラスト(S字カーブ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "contrast-scurve",
  cat: "screen",
  kind: "shader",
  order: 1080,
  title: "コントラスト(S字カーブ)",
  aka: ["Contrast", "S-Curve", "階調カーブ"],
  summary: "明るさの対応を S 字に曲げ、中間調の傾きを急にして暗い所はより暗く、明るい所はより明るくする。両端自体は固定されるが、端に近い階調は圧縮されるので、締まる代わりに暗部・明部の細部は潰れやすい。",
  loop: 8,
  uses: ["film", "product", "ui"],
  impressions: ["bold", "calm"],
  compare: { off: "直線の階調", on: "S 字で中間を急に" },
  values: ["strength 0.65", "中心 0.50(固定)", "exposure 1.0", "絵 320 × 200"],
  related: ["color-grading-lut", "saturation-control", "duotone-map", "solarize-effect"],
};
export default meta;
