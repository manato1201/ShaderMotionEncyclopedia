/* 局所時間膨張フィールド(場所ごとの倍率) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "local-time-dilation-field",
  cat: "interpolation",
  kind: "motion",
  order: 2520,
  title: "局所時間膨張フィールド(場所ごとの倍率)",
  aka: ["Local Time Dilation Field"],
  summary: "中心に近いほど遅く進むような場を与えると、同じ動きでも場所によって位相がずれていく。デモでは中心と周辺で進み方が違う要素の群れとして見せる。",
  loop: 6,
  uses: ["product", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "どこでも同じ速さで進む", on: "場所ごとに速さが違う" },
  values: ["loop 6s", "count 24 · freq 4", "cycles 3 / loop · amp 0.52", "#e63946 → #f1fa8c → #457b9d"],
};
export default meta;
