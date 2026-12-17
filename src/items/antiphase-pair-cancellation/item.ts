/* 逆位相ペアの打ち消し — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "antiphase-pair-cancellation",
  cat: "array",
  kind: "motion",
  order: 2200,
  title: "逆位相ペアの打ち消し",
  aka: ["Antiphase Cancellation"],
  summary: "対になる要素が逆向きに動くため、個々の動きは大きくても合計は変わらない。デモでは要素が激しく動くのに全体の重心の印が止まって見える様子として見せる。",
  loop: 6,
  uses: ["film", "product"],
  impressions: ["soft", "calm"],
  compare: { off: "全体も一緒に揺れる", on: "個々は動いて全体は静止" },
  values: ["loop 6s", "count 72 · freq 10", "cycles 1 / loop · amp 0.25", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
