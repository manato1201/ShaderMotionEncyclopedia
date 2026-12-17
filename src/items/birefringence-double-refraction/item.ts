/* 複屈折と二重像 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "birefringence-double-refraction",
  cat: "optics",
  kind: "shader",
  order: 2050,
  title: "複屈折と二重像",
  aka: ["Birefringence"],
  summary: "方解石のような結晶では光が常光と異常光に分かれ、下の文字が二重に見える。デモでは板の模様が二重にずれる様子として見せる。",
  loop: 4,
  uses: ["diagram", "product"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "一つの像", on: "二重に分かれた像" },
  values: ["loop 4s", "count 64 · freq 4", "cycles 4 / loop · amp 0.5", "#e2e8f0 → #94a3b8 → #0f172a"],
};
export default meta;
