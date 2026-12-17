/* 半遮蔽領域(片眼だけに見える部分) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "half-occluded-region",
  cat: "depth",
  kind: "motion",
  order: 2060,
  title: "半遮蔽領域(片眼だけに見える部分)",
  aka: ["Half-Occluded Region"],
  summary: "手前の物の縁では、左右の目で見える背景の範囲がずれるため、片方にだけ見える帯ができる。帯の位置と幅が、遮蔽物との距離差を伝える。デモでは遮蔽物の両側にできる片眼だけの帯として見せる。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "soft"],
  compare: { off: "両眼で同じに見える背景", on: "片眼だけの帯を持つ縁" },
  values: ["loop 4s", "count 60 · freq 4", "cycles 2 / loop · amp 0.375", "#e76f51 → #2a9d8f → #f4a261"],
};
export default meta;
