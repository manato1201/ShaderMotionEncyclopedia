/* Lシステム(文字列の書き換え) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "l-system-string-rewriting",
  cat: "procedural",
  kind: "shader",
  order: 2310,
  title: "Lシステム(文字列の書き換え)",
  aka: ["L-System"],
  summary: "世代を重ねるごとに枝が増え、自己相似な植物らしい形が育つ。デモでは枝分かれして育つ構造として見せ、単純な線分との対比で原理が読めるようにする。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "単純な線分", on: "枝分かれして育つ構造" },
  values: ["loop 10s", "count 32 · freq 11", "cycles 1 / loop · amp 0.39", "#e76f51 → #2a9d8f → #f4a261"],
};
export default meta;
