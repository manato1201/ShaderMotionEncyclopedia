/* 四面体プローブ補間 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "tetrahedral-probe-interpolation",
  cat: "lighting",
  kind: "shader",
  order: 2650,
  title: "四面体プローブ補間",
  aka: ["Tetrahedral Light Probe Interpolation"],
  summary: "部屋の形に合わせてプローブを置けるため、格子より少ない点で場所ごとの環境光を表せる。デモでは四面体の頂点の色が内部で混ざる様子として見せる。",
  loop: 10,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "tense"],
  compare: { off: "規則格子のプローブ", on: "形に合わせた不規則配置" },
  values: ["loop 10s", "count 67 · freq 8", "cycles 3 / loop · amp 0.2", "#90caf9 → #1b263b → #f1fa8c"],
};
export default meta;
