/* 非周期モノタイル(帽子タイル) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "aperiodic-monotile-hat",
  cat: "procedural",
  kind: "shader",
  order: 2350,
  title: "非周期モノタイル(帽子タイル)",
  aka: ["Aperiodic Monotile (Hat)"],
  summary: "同じ形が向きを変えて集まり、大きな階層構造が現れる。デモでは非周期にしか並ばないタイルとして見せ、周期的に並ぶタイルとの対比で原理が読めるようにする。",
  loop: 8,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "周期的に並ぶタイル", on: "非周期にしか並ばないタイル" },
  values: ["loop 8s", "count 60 · freq 3", "cycles 1 / loop · amp 0.49", "#2a9d8f → #e9c46a → #264653"],
};
export default meta;
