/* 向きの波(棒を斜めに回す) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rotate-wave-grid",
  cat: "array",
  kind: "motion",
  order: 1110,
  title: "向きの波(棒を斜めに回す)",
  aka: ["Rotate Wave Grid", "回転の波"],
  summary: "格子に並べた棒を、斜めの順番で 90 度回す。横向きだった棒が縦向きに変わる境目が斜めに進み、向きの模様そのものが波になる。",
  loop: 6,
  uses: ["ui", "film", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "全部いっせいに回す", on: "斜めの順番で回す" },
  values: ["7×5 = 35 本 · 間隔 0.52", "遅れ = (列 + 行) / 10 × 2.2s", "開始 0.4s · 回す時間 0.9s", "回転 90°"],
  related: ["flip-wave-cards", "diagonal-sweep-delay", "pendulum-wave"],
};
export default meta;
