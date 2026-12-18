/* モアレ(うなり)模様 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "moire-beat-pattern",
  cat: "shader-post",
  kind: "shader",
  order: 300,
  title: "モアレ(うなり)模様",
  aka: ["Moire Beat Pattern"],
  summary: "細かい格子同士が少しずれた周期で重なると、元のどちらにも無い大きな波が浮かぶ。デモでは干渉模様の板として、うなりの周期が変わる様子を見せる。",
  loop: 8,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "soft"],
  compare: { off: "二つの細かい格子だけ", on: "大きなうなりが浮かび上がる" },
  values: ["loop 8s", "count 75 · freq 14", "cycles 4 / loop · amp 0.19", "#ff6b35 → #004e89 → #f7c548"],
};
export default meta;
