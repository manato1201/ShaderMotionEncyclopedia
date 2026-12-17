/* 主虹のデカルト角 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "primary-rainbow-descartes",
  cat: "optics",
  kind: "shader",
  order: 2160,
  title: "主虹のデカルト角",
  aka: ["Primary Rainbow"],
  summary: "水滴に入った光は内部で一度反射して出る際、特定の角度に集中するため虹の円弧になる。デモでは色の弧が一定の角度に現れる様子として見せる。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "散らばる色", on: "一定角に集まる色の弧" },
  values: ["loop 5s", "count 20 · freq 9", "cycles 3 / loop · amp 0.15", "#fbbf24 → #f472b6 → #312e81"],
};
export default meta;
