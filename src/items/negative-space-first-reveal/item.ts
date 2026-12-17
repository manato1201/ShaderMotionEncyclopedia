/* 余白と欠けで先に形を読ませる出現 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "negative-space-first-reveal",
  cat: "reveal",
  kind: "shader",
  order: 2210,
  title: "余白と欠けで先に形を読ませる出現",
  aka: ["Negative Space First Reveal"],
  summary: "人は空白の形からも主題の輪郭を読み取るため、実体がなくても形の予感が成立する。その後に実体が入ると、予感が裏付けられる気持ちよさが生まれる。デモでは空白の形として先に見える輪郭と、後から入る実体として見せる。",
  loop: 4,
  uses: ["game", "product"],
  impressions: ["tense", "bold"],
  compare: { off: "実体が直接現れる形", on: "空白が先に形を示す出現" },
  values: ["loop 4s", "count 42 · freq 7", "cycles 1 / loop · amp 0.15", "#606c38 → #dda15e → #283618"],
};
export default meta;
