/* 横ずれのグリッチ登場 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "glitch-slice",
  cat: "shader-sf",
  kind: "shader",
  order: 120,
  title: "横ずれのグリッチ登場",
  aka: ["Glitch Slice", "グリッチ", "帯のずれ"],
  summary: "形を横の帯に区切り、帯ごとに乱数で決めた量だけ左右へずらす。ずれは短い間隔で切り替わり、登場と退場のときだけ強くして途中で収めると、信号が乱れてから安定する登場になる。",
  loop: 6,
  uses: ["ui", "game", "film"],
  impressions: ["tense", "brisk"],
  compare: { off: "一様に出る", on: "帯ごとに左右にずれて現れる" },
  values: ["ずれ ±0.09 (まれに最大 0.198)", "帯 12 本 · 高さ 0.096", "切り替え 8 回/s", "包絡線 0〜1.8s で収まり 4.2〜6s で強まる"],
  related: ["pixel-dissolve", "hologram-scan", "dissolve"]
};
export default meta;
