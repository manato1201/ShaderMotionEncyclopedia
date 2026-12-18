/* Lシステムの枝分かれ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "l-system-string-rewriting",
  cat: "shader-procedural",
  kind: "shader",
  order: 250,
  title: "Lシステムの枝分かれ",
  aka: ["L-system"],
  summary: "枝を子枝へ置き換える書き換え規則を世代ごとに繰り返すと、自己相似な枝分かれが育ち、木や草・珊瑚のような植物らしい形になる。角度と縮小率で樹形が変わる。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "枝のない一本の茎", on: "世代を重ねて枝が増える" },
  values: ["loop 10s", "世代 8", "枝分かれ 2〜3 本"],
};
export default meta;
