/* 進行表示の正直さ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "determinate-progress-honesty",
  cat: "uimotion",
  kind: "motion",
  order: 2230,
  title: "進行表示の正直さ",
  aka: ["Determinate Progress"],
  summary: "割合が分かれば残りの見通しが立ち、分からない場合はその旨が伝わるため待ち方が決められる。デモでは列の高さの変化を進み具合になぞらえて見せる。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "測れなくても割合らしく見せる", on: "測れる場合だけ割合を示す" },
  values: ["loop 6s", "count 22 · freq 13", "cycles 3 / loop · amp 0.48", "#166534 → #86efac → #f97316"],
};
export default meta;
