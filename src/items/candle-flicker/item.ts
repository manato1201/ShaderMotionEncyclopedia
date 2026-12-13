/* ろうそくの揺れる明かり — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "candle-flicker",
  cat: "lightmove",
  kind: "motion",
  order: 110,
  title: "ろうそくの揺れる明かり",
  aka: ["Candle Flicker", "明かりのちらつき", "炎の揺らぎ"],
  summary:
    "ろうそくの明かりの強さ・炎の傾き・伸びを、周期の違う正弦を重ねて少しずつずらす。乱数を使わなくても不規則に見え、壁や柱に当たる明るさまで一緒に揺れる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["calm", "dreamy"],
  compare: { off: "一定の光", on: "不規則に揺れる" },
  values: [
    "ループ 6s",
    "強さ 1±0.16(正弦 3 本)",
    "周期 ループに 3・7・13 回",
    "傾き 最大約 0.10rad",
    "炎の伸び 1±0.12",
  ],
  related: ["lighthouse-beam", "light-reveal", "sun-arc-shadow"],
};
export default meta;
