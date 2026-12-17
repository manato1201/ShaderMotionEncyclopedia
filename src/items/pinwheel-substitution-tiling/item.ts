/* 風車タイル(置換による敷き詰め) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pinwheel-substitution-tiling",
  cat: "procedural",
  kind: "shader",
  order: 2390,
  title: "風車タイル(置換による敷き詰め)",
  aka: ["Pinwheel Substitution Tiling"],
  summary: "世代を重ねるごとにタイルの向きの種類が増え、全体に回転の秩序が現れる。デモでは向きの増えていくタイル群として見せ、一様な向きのタイルとの対比で原理が読めるようにする。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "一様な向きのタイル", on: "向きの増えていくタイル群" },
  values: ["loop 6s", "count 88 · freq 9", "cycles 1 / loop · amp 0.59", "#e76f51 → #2a9d8f → #f4a261"],
};
export default meta;
