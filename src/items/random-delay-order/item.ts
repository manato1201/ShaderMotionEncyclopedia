/* ばらばらの順番(固定シードの乱数) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "random-delay-order",
  cat: "array",
  kind: "motion",
  order: 1040,
  title: "ばらばらの順番(固定シードの乱数)",
  aka: ["Random Delay", "ランダムな時間差"],
  summary: "格子の各場所に、固定シードのハッシュで決めた遅れを与える。順番はばらばらでも毎回同じなので、再生やシークをしても同じ散らばり方になる。",
  loop: 6,
  uses: ["ui", "game", "film"],
  impressions: ["brisk", "soft"],
  compare: { off: "全部いっせいに浮く", on: "場所ごとに決めた遅れで浮く" },
  values: ["8×6 = 48 個 · 間隔 0.44", "遅れ = hash(番号 + 1) × 2.4s", "開始 0.4s · 山の幅 1.1s", "浮き上がり 0.65 · 拡大 1.25 倍"],
  related: ["checker-delay-order", "grid-wave-delay", "lissajous-swarm"],
};
export default meta;
