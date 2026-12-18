/* 弾んで行き過ぎる(弾性) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "elastic-overshoot-move",
  cat: "motion-basic",
  kind: "motion",
  order: 90,
  title: "弾んで行き過ぎる(弾性)",
  aka: ["Elastic Out", "ばねの行き過ぎ", "弾性イージング"],
  summary: "目標を通り過ぎては戻る振動を、少しずつ小さくしながら収める動き。ゼリーやゴムのような柔らかさと、元気のよさが同時に出る。",
  loop: 6,
  uses: ["ui", "game"],
  impressions: ["brisk", "soft"],
  compare: { off: "行き過ぎずに止まる", on: "弾んで行き過ぎる" },
  values: ["距離 2.6 · 移動 2.4s", "最初の行き過ぎ 距離の約 37%(+0.97)", "振動は約 3 回で収まる", "減衰 2^(-10u)"],
  related: ["back-ease-move", "decelerate-move", "squash-stretch", "spring-settle"]
};
export default meta;
