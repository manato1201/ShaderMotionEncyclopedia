/* 高さ相関のある可視性項 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "height-correlated-visibility",
  cat: "lighting",
  kind: "shader",
  order: 2050,
  title: "高さ相関のある可視性項",
  aka: ["Height-Correlated Smith Visibility"],
  summary: "光の入る遮蔽と出る遮蔽は独立ではなく、高い微小面ほど両方を免れる。その相関を入れると粗い面の明るさが正確になる。デモでは粗い球の全体の明るさの底上げとして見せる。",
  loop: 4,
  uses: ["diagram", "product"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "遮蔽を独立に掛けた暗さ", on: "相関を入れた正しい明るさ" },
  values: ["loop 4s", "count 64 · freq 4", "cycles 4 / loop · amp 0.5", "#e2e8f0 → #94a3b8 → #0f172a"],
};
export default meta;
