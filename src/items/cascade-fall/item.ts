/* 順に落ちていく — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cascade-fall",
  cat: "array",
  kind: "motion",
  order: 130,
  title: "順に落ちていく",
  aka: ["Cascade Fall", "時間差落下", "遅れを列の順に与える"],
  summary:
    "並んだ物が同じ落下を、列の順に少しずつ遅れて始める。遅れを番号に比例させるだけで、ばらばらの落下が左から右へ伝わる連鎖に見える。",
  loop: 6,
  uses: ["ui", "game", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "一斉に落ちる", on: "時間差で次々に落ちる" },
  values: [
    "9 個 · 間隔 0.62",
    "遅れ 0.18s × 番号",
    "落下 0.70s · 高さ 1.6",
    "落下 ease-in quad",
    "戻り 0.80s · 遅れ 0.12s × 番号",
  ],
  related: ["radial-stagger", "wave-bars", "jump-arc"],
};
export default meta;
