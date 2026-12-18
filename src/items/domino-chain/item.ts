/* ドミノの連鎖 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "domino-chain",
  cat: "motion-physics",
  kind: "motion",
  order: 120,
  title: "ドミノの連鎖",
  aka: ["Domino Chain", "将棋倒し", "連鎖の時間差"],
  summary: "並べた板が、前の 1 枚に当たった瞬間から順に倒れる。倒れる角度を加速の式と「次の板に当たって止まる角度」の閉じた式で決めるので、物理演算なしで連鎖の時間差ともたれ合いが t だけで決まる。",
  loop: 8,
  uses: ["film", "game", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "一斉に倒れる", on: "前が当たってから次が動く" },
  values: ["14 枚 · H 0.8 · T 0.1 · 間隔 0.42", "θ = 90°·(τ / 0.55s)²", "当たる角 asin((S − T) / H) ≈ 23.6°", "遅れ ≈ 0.28s / 枚", "6.6〜7.6s で起き上がる"],
  related: ["bounce-decay", "radial-ripple", "pendulum-wave", "shatter-burst"]
};
export default meta;
