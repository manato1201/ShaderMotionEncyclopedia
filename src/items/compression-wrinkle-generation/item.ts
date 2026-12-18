/* 関節の皺(圧縮で寄る布・皮膚) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "compression-wrinkle-generation",
  cat: "shader-surface",
  kind: "shader",
  order: 70,
  title: "関節の皺(圧縮で寄る布・皮膚)",
  aka: ["Compression Wrinkles"],
  summary: "肘を曲げると内側の布や皮膚が圧縮され、圧縮方向と直交する皺が寄る。曲げ角に応じて皺の深さが増す様子と、曲げても滑らかなままの表面を比べる。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "曲げても内側は滑らか", on: "肘の内側に皺が寄る" },
  values: ["loop 4s", "肘の曲げ 14〜123°", "皺 5 本", "皺の深さ 最大 7.5mm相当"],
};
export default meta;
