/* 金属の傷 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "scratch-metal",
  cat: "shader-surface",
  kind: "shader",
  order: 300,
  title: "金属の傷",
  aka: ["Scratches on Metal", "引っかき傷", "擦れ傷"],
  summary:
    "使い込まれた金属板には、方向の違う細かい傷が入り、光を散らして鈍く光る。傷を細線の集まりとして描き、傷の所だけ粗さを上げてハイライトをぼかすと、光が動くたびに傷がきらめく金属に見える。",
  loop: 6,
  uses: ["game", "product"],
  impressions: ["explanatory", "calm"],
  compare: { off: "傷のない金属板", on: "傷の入った金属板" },
  values: [
    "loop 6s · 光の揺れ 1 周期",
    "scratch 0.65",
    "傷 3 方向(横・斜め・縦)",
    "粗さ 0.16→0.55",
  ],
  related: ["metalness-roughness-map", "aniso-highlight", "cubemap-reflection"],
};
export default meta;
