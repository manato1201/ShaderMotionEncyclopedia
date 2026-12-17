/* 両側協調の同位相と逆位相 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bilateral-phase-coordination",
  cat: "body",
  kind: "motion",
  order: 2290,
  title: "両側協調の同位相と逆位相",
  aka: ["Bilateral Coordination"],
  summary: "左右を同時に動かすか互い違いに動かすかが、協調の安定した形である。デモでは回転体と逆向きに回る輪を位相関係の模式として見せ、安定な位相への引き込みは考え方として示す。",
  loop: 8,
  uses: ["film", "ui"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "どんな位相差でも安定する", on: "同位相と逆位相へ引き込まれる" },
  values: ["loop 8s", "count 36 · freq 7", "cycles 1 / loop · amp 0.18", "#b388ff → #651fff → #84ffff"],
};
export default meta;
