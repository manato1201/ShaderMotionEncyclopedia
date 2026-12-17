/* 視線・頭・体幹の順序 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gaze-head-trunk-sequence",
  cat: "body",
  kind: "motion",
  order: 2120,
  title: "視線・頭・体幹の順序",
  aka: ["Gaze-Head-Trunk Sequence"],
  summary: "振り向きは一つの回転ではなく、速い部位から遅い部位への受け渡しである。デモでは関節の連なりが順に同じ方向へ回る様子として、三つの部位の順序の模式を見せる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["soft", "calm"],
  compare: { off: "全身が同時に回る", on: "眼・頭・体幹の順に回る" },
  values: ["loop 5s", "count 18 · freq 12", "cycles 4 / loop · amp 0.42", "#f4a261 → #264653 → #e9c46a"],
};
export default meta;
