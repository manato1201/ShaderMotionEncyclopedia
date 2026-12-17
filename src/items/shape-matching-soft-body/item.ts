/* 形状マッチングの軟体 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shape-matching-soft-body",
  cat: "physics",
  kind: "motion",
  order: 2220,
  title: "形状マッチングの軟体",
  aka: ["Shape Matching Soft Body"],
  summary: "元の形への復元を目標位置として与えるため、潰れてから元の形へ戻ろうとする挙動が得られる。デモでは潰れた粒子群が元の形へ引き戻される様子として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "形が崩れたまま戻らない", on: "目標形状へ引き戻される" },
  values: ["loop 4s", "count 24 · freq 3", "cycles 1 / loop · amp 0.2", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
