/* 地平線比による高さの推定 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "horizon-ratio-height-estimation",
  cat: "depth",
  kind: "motion",
  order: 2150,
  title: "地平線比による高さの推定",
  aka: ["Horizon Ratio"],
  summary: "目の高さの線が物を切る位置は、距離が変わっても高さの比として保たれる。地面に立つ物同士では、この比で高さの比較ができる。デモでは地平線が複数の物を切る位置と、その比の一定さとして見せる。",
  loop: 10,
  uses: ["film", "product"],
  impressions: ["brisk", "bold"],
  compare: { off: "高さが比べられない配置", on: "比で高さが読める配置" },
  values: ["loop 10s", "count 60 · freq 3", "cycles 3 / loop · amp 0.33", "#3a86ff → #8338ec → #ffbe0b"],
};
export default meta;
