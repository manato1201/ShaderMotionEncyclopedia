/* 並行編集で同時進行を示す — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "parallel-editing-crosscut",
  cat: "camera",
  kind: "motion",
  order: 2150,
  title: "並行編集で同時進行を示す",
  aka: ["Parallel Editing"],
  summary: "離れた場所の出来事を交互に見せると、観客はそれらが同時だと理解する。デモでは棒の列を進む波の交代として、並行する流れの模式を見せる。",
  loop: 10,
  uses: ["film", "product"],
  impressions: ["soft", "calm"],
  compare: { off: "出来事が順番に示される", on: "二つの出来事が並行して進む" },
  values: ["loop 10s", "count 40 · freq 5", "cycles 3 / loop · amp 0.18", "#90caf9 → #1565c0 → #ffcc80"],
};
export default meta;
