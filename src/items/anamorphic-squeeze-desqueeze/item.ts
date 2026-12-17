/* アナモルフィックの圧縮と伸長 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "anamorphic-squeeze-desqueeze",
  cat: "camera",
  kind: "motion",
  order: 2230,
  title: "アナモルフィックの圧縮と伸長",
  aka: ["Anamorphic Squeeze"],
  summary: "横方向だけ倍率が違うレンズは、記録と再生で形が変わる。デモでは板上の縦縞を横方向の倍率差の模式として見せ、圧縮と伸長そのものは考え方として示す。",
  loop: 8,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "縦横の倍率が同じ", on: "横だけ圧縮され伸長で戻る" },
  values: ["loop 8s", "count 32 · freq 10", "cycles 4 / loop · amp 0.3", "#a5d6a7 → #2e7d32 → #fff59d"],
};
export default meta;
