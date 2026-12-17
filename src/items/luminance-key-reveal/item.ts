/* 輝度キーによる出現(明るさの順) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "luminance-key-reveal",
  cat: "reveal",
  kind: "shader",
  order: 2050,
  title: "輝度キーによる出現(明るさの順)",
  aka: ["Luminance Key Reveal"],
  summary: "明るい所が先に現れると光が差し込むような読みになり、暗い所が先だと影から形が浮かぶ読みになる。順序が絵の内容と結びつくため、出現そのものが意味を持つ。デモでは明るい帯から順に現れる板と、その逆順の板として見せる。",
  loop: 10,
  uses: ["game", "product"],
  impressions: ["tense", "bold"],
  compare: { off: "全体が一様に現れる面", on: "明暗の順に現れる面" },
  values: ["loop 10s", "count 18 · freq 15", "cycles 1 / loop · amp 0.33", "#606c38 → #dda15e → #283618"],
};
export default meta;
