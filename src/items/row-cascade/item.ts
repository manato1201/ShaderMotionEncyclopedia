/* 行の滝(行ごとに落ちて積む) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "row-cascade",
  cat: "array",
  kind: "motion",
  order: 1060,
  title: "行の滝(行ごとに落ちて積む)",
  aka: ["Row Cascade", "行ごとの落下"],
  summary: "壁に並べたブロックを、上の行から順に落として積み上げる。行の中では左がわずかに先行するので、水平な帯が少し傾きながら降りてくる。",
  loop: 6,
  uses: ["ui", "film", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "全部いっせいに落ちる", on: "上の行から順に落とす" },
  values: ["7×5 = 35 個 · 間隔 0.48", "遅れ = (上からの行 / 4 × 0.85 + 列 / 6 × 0.15) × 2.2s", "開始 0.4s · 落下 0.9s", "落下距離 1.1"],
  related: ["column-cascade", "diagonal-sweep-delay", "domino-chain"],
};
export default meta;
