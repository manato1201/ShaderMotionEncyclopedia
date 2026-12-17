/* 同時対比 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "simultaneous-contrast",
  cat: "colorscience",
  kind: "shader",
  order: 2200,
  title: "同時対比",
  aka: ["Simultaneous Contrast"],
  summary: "暗い背景の上の灰色は明るく、明るい背景の上では暗く見える。デモでは同心円の板として、背景が中心の見えをずらす考え方をなぞらえる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "背景なしで色を決める", on: "背景で中心の見えがずれる" },
  values: ["loop 10s", "count 49 · freq 4", "cycles 4 / loop · amp 0.225", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
