/* 同心円の輪(中心からの距離) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "radial-rings-pattern",
  cat: "shader-procedural",
  kind: "shader",
  order: 400,
  title: "同心円の輪(中心からの距離)",
  aka: ["Radial Rings", "同心円", "年輪"],
  summary: "中心からの距離を周期に変えると同心円の輪が広がる。距離 1 つで決まる模様は、波紋や年輪、的のような図形の土台になる。",
  loop: 8,
  uses: ["ui", "diagram", "product"],
  impressions: ["calm", "bold"],
  compare: { off: "まっすぐな縞", on: "中心からの距離で輪にする" },
  values: ["周期 fract(r × 1.6)", "輪の境目を差し色", "scale 1.7", "8s ループ"],
  related: ["spiral-pattern", "stripes-pattern", "halftone-dots-pattern"]
};
export default meta;
