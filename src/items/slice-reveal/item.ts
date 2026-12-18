/* 横の帯がずれて集まる出現 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "slice-reveal",
  cat: "motion-ui",
  kind: "motion",
  order: 410,
  title: "横の帯がずれて集まる出現",
  aka: ["Slice Reveal", "帯の集合", "スライス出現"],
  summary: "形を横向きの帯に切り分け、帯ごとに左右交互の位置から滑り込ませて組み立てる。帯の順番を下から上にすると、積み上がるような出現になる。",
  loop: 6,
  uses: ["product", "film", "ui"],
  impressions: ["bold", "brisk"],
  compare: { off: "透明度で一様に出す", on: "帯を左右から滑り込ませる" },
  values: ["現れる 2.5s · 戻る 1.6s / 6s", "帯 9 段", "ずれ幅 1.1 · 帯の遅延 0.6 まで", "edge 0.08 · glow 4"],
  related: ["blinds-wipe", "clip-plane-reveal", "mosaic-assemble"]
};
export default meta;
