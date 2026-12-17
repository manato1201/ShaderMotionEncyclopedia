/* ヤングの二重スリット干渉 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "young-double-slit-interference",
  cat: "optics",
  kind: "shader",
  order: 2080,
  title: "ヤングの二重スリット干渉",
  aka: ["Young Double-Slit Interference"],
  summary: "二つのスリットを通った光は場所ごとに強め合い弱め合い、等間隔の縞になる。デモでは板の上に明暗の縞が並ぶ様子として見せる。",
  loop: 5,
  uses: ["diagram", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "一様に明るい板", on: "等間隔の明暗縞" },
  values: ["loop 5s", "count 20 · freq 9", "cycles 3 / loop · amp 0.15", "#ff8a80 → #ffd1dc → #334155"],
};
export default meta;
