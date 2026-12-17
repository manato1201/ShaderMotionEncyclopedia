/* リザーバー再標本(ReSTIR) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "reservoir-resampling-restir",
  cat: "sampling",
  kind: "shader",
  order: 2120,
  title: "リザーバー再標本(ReSTIR)",
  aka: ["Reservoir Resampling (ReSTIR)"],
  summary: "多くの候補の中から寄与の大きいものを確率的に一つ残し、近傍や前フレームの候補とも競わせる。デモでは群れの要素が集まる様子として、良い候補が受け継がれる考え方をなぞらえる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "soft"],
  compare: { off: "毎回候補を一から選ぶ", on: "良い候補が保持され再利用される" },
  values: ["loop 5s", "count 79 · freq 6", "cycles 4 / loop · amp 0.55", "#0f4c5c → #2a9d8f → #e9c46a"],
};
export default meta;
