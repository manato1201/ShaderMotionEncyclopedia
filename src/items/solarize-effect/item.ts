/* ソラリゼーション — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "solarize-effect",
  cat: "screen",
  kind: "shader",
  order: 1120,
  title: "ソラリゼーション",
  aka: ["Solarize", "ソラリ", "部分反転"],
  summary: "しきい値より明るい成分だけを折り返して反転させ、暗い側はそのまま残す。明るい所が暗く沈んで輪郭に不思議な縁ができ、写真の現像事故から生まれた表現になる。",
  loop: 8,
  uses: ["film", "ui"],
  impressions: ["dreamy", "tense"],
  compare: { off: "元の色", on: "0.50 より明るい成分を折り返す" },
  values: ["threshold 0.50", "amount 1.0", "回転台 8s / 1 周", "絵 320 × 200"],
  related: ["invert-negative", "contrast-scurve", "duotone-map"],
};
export default meta;
