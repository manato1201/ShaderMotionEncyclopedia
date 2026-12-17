/* 陰影からの形状復元 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shape-from-shading",
  cat: "depth",
  kind: "motion",
  order: 2190,
  title: "陰影からの形状復元",
  aka: ["Shape from Shading"],
  summary: "光の方向が分かれば、明るい場所は光へ向いた面、暗い場所は背けた面として読める。輪郭や視差がなくても、陰影の勾配だけで凹凸が立ち上がる。デモでは明暗の勾配だけで凹凸が読める球状の面として見せる。",
  loop: 8,
  uses: ["diagram", "ui"],
  impressions: ["bold", "immersive"],
  compare: { off: "明暗のない平らな面", on: "陰影で凹凸が読める面" },
  values: ["loop 8s", "count 12 · freq 15", "cycles 3 / loop · amp 0.51", "#ef476f → #ffd166 → #118ab2"],
};
export default meta;
