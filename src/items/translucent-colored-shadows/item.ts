/* 色ガラスの色付き影(ステンドグラス) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "translucent-colored-shadows",
  cat: "shader-light",
  kind: "shader",
  order: 670,
  title: "色ガラスの色付き影(ステンドグラス)",
  aka: ["Translucent Colored Shadows"],
  summary: "色ガラスのような素材では影が黒くならず透過色に染まる。深度と一緒に透過色を保存すると、ステンドグラスの光の斑が再現できる。デモは影マップではなく、床へ色の斑を直接投影する近似で見せる。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "黒い影だけ", on: "透過色に染まる影" },
  values: ["loop 6s", "色ガラス6枚", "床の色の斑"],
};
export default meta;
