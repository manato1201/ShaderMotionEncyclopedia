/* 蔵本モデルの位相結合 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "kuramoto-phase-coupling",
  cat: "array",
  kind: "motion",
  order: 2170,
  title: "蔵本モデルの位相結合",
  aka: ["Kuramoto Phase Coupling"],
  summary: "結合が弱いうちは位相がばらばらだが、強くすると位相差が一定に保たれる集団へ引き込まれていく。デモではばらついた位相の点が円周上で集団としてそろって回る様子として見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "位相がばらばらのまま", on: "結合で位相差が一定に保たれる" },
  values: ["loop 5s", "count 36 · freq 5", "cycles 2 / loop · amp 0.3", "#06d6a0 → #118ab2 → #ffd166"],
};
export default meta;
