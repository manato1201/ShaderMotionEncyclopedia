/* クロスハッチング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cross-hatching",
  cat: "shader-post",
  kind: "shader",
  order: 100,
  title: "クロスハッチング",
  aka: ["Cross Hatching", "斜線陰影", "ハッチング"],
  summary:
    "明るさの段階に応じて斜線を 1 方向・2 方向・3 方向と重ね、ペン画のような陰影にする。線は画面座標で引くので、物が動いても紙の上の線のように張り付いて見える。",
  loop: 6,
  uses: ["film", "diagram", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "なめらかな陰影の静物", on: "斜線の重なりで描くペン画の陰影" },
  values: [
    "loop 6s",
    "明るさの段階 4 段(0.75 / 0.5 / 0.3)",
    "線の密度 uLineFreq 90",
    "線の向き 45° / −45° / 0°",
    "光の向きが 6s で 1 往復",
  ],
  related: ["halftone-dots-pattern"],
};
export default meta;
