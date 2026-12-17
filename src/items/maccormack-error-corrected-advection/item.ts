/* MacCormack誤差補正移流 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "maccormack-error-corrected-advection",
  cat: "flow",
  kind: "shader",
  order: 2090,
  title: "MacCormack誤差補正移流",
  aka: ["MacCormack Advection"],
  summary: "MacCormack法は前進移流の結果を逆向きに戻し、元の値との差から数値拡散の誤差を見積もって補正し、細部を取り戻す。デモでは染料の縁がぼけずに残る様子として見せる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "補正なしで縁がぼける", on: "誤差補正で縁が残る" },
  values: ["loop 8s", "count 72 · freq 13", "cycles 1 / loop · amp 0.54", "#264653 → #2a9d8f → #e9c46a"],
};
export default meta;
