/* 渦の伸長と傾斜 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vortex-stretching-tilting",
  cat: "flow",
  kind: "shader",
  order: 2160,
  title: "渦の伸長と傾斜",
  aka: ["Vortex Stretching and Tilting"],
  summary: "渦伸長は渦管が流れに引き伸ばされると細く速く回るようになる現象で、二次元には存在しない。デモでは渦の管が伸びて回転が強まる様子として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "二次元では渦が強まらない", on: "伸長で回転が増幅する" },
  values: ["loop 4s", "count 32 · freq 6", "cycles 4 / loop · amp 0.45", "#2b2d42 → #8d99ae → #edf2f4"],
};
export default meta;
