/* ソーベル輪郭検出 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sobel-edge-detect",
  cat: "shader-post",
  kind: "shader",
  order: 440,
  title: "ソーベル輪郭検出",
  aka: ["Sobel", "輪郭検出", "エッジ検出"],
  summary: "左右と上下の明るさの差を重み付きで測り、差の大きい所を輪郭として白く出す。平らな面は元の絵の 0.15 倍まで暗く沈み、形の境目が線になって浮かぶ。",
  loop: 6,
  uses: ["diagram", "ui", "game"],
  impressions: ["explanatory", "tense"],
  compare: { off: "元の絵", on: "明るさの差を輪郭として出す" },
  values: ["gain 2.0", "baseMix 0.15", "読む点 3×3", "絵 320 × 200"],
  related: ["emboss-filter", "sharpen-unsharp", "edge-outline"]
};
export default meta;
