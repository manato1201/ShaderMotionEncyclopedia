/* ロシアンルーレットによる打ち切り — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "russian-roulette-sampling",
  cat: "sampling",
  kind: "shader",
  order: 2180,
  title: "ロシアンルーレットによる打ち切り",
  aka: ["Russian Roulette"],
  summary: "弱い経路の計算を早めに諦める代わり、続けた経路を重く数えることで平均は変わらない。デモでは点群の散らばりとして、間引きと重み補正の考え方をなぞらえる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "弱い経路まで全部計算する", on: "確率で切り、残りを重くする" },
  values: ["loop 6s", "count 77 · freq 10", "cycles 2 / loop · amp 0.57", "#10002b → #9d4edd → #e0aaff"],
};
export default meta;
