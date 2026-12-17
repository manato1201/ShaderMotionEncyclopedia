/* 遅延分布の逆関数設計 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "delay-distribution-inverse-cdf",
  cat: "array",
  kind: "motion",
  order: 2010,
  title: "遅延分布の逆関数設計",
  aka: ["Inverse-CDF Delay Distribution"],
  summary: "遅延を位置の比例ではなく分布曲線で決めると、始まりに固まって後半がまばらになるような時間の偏りを作れる。デモでは累積分布曲線の傾きが急な区間で要素が次々に光る様子として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "等間隔に順に光る", on: "分布の偏りで固まって光る" },
  values: ["loop 4s", "count 24 · freq 3", "cycles 1 / loop · amp 0.2", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
