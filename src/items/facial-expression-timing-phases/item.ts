/* 表情の立ち上がりと消え方 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "facial-expression-timing-phases",
  cat: "body",
  kind: "motion",
  order: 2100,
  title: "表情の立ち上がりと消え方",
  aka: ["Expression Timing Phases"],
  summary: "急に現れて急に消える表情と、ゆっくり滲む表情では印象が違う。デモでは要素の強さが山型に変化する様子として見せる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["brisk", "bold"],
  compare: { off: "表情が瞬時に切り替わる", on: "立ち上がりと消え方に過程がある" },
  values: ["loop 10s", "count 60 · freq 8", "cycles 2 / loop · amp 0.3", "#ffd166 → #ef476f → #118ab2"],
};
export default meta;
