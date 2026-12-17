/* 燐光の残光 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "phosphorescence-afterglow",
  cat: "optics",
  kind: "shader",
  order: 2130,
  title: "燐光の残光",
  aka: ["Phosphorescence"],
  summary: "蓄光材は光を蓄えて暗所で徐々に放つため、消灯後もしばらく光り続けて弱まる。デモでは板の光が時間とともに減衰する様子として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "消灯で即座に暗い", on: "消灯後も弱く光り続ける" },
  values: ["loop 4s", "count 64 · freq 4", "cycles 4 / loop · amp 0.5", "#ffd166 → #7ec8ff → #2b3a55"],
};
export default meta;
