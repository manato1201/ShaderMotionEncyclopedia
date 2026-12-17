/* 二次元モチーフの繰り返し(剰余による複製) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "domain-repetition-modulo",
  cat: "procedural",
  kind: "shader",
  order: 2470,
  title: "二次元モチーフの繰り返し(剰余による複製)",
  aka: ["Domain Repetition"],
  summary: "一つの図柄の定義から、平面全面に並ぶ繰り返し模様が得られる。デモでは繰り返すモチーフとして見せ、単独のモチーフとの対比で原理が読めるようにする。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "単独のモチーフ", on: "平面に繰り返すモチーフ" },
  values: ["loop 4s", "count 64 · freq 7", "cycles 1 / loop · amp 0.33", "#e76f51 → #2a9d8f → #f4a261"],
};
export default meta;
