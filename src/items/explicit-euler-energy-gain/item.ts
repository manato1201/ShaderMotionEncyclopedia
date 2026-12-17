/* 陽的オイラーのエネルギー増大 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "explicit-euler-energy-gain",
  cat: "physics",
  kind: "motion",
  order: 2010,
  title: "陽的オイラーのエネルギー増大",
  aka: ["Explicit Euler Integration"],
  summary: "単純な更新順序のせいで振動の振幅が少しずつ育ち、やがて不自然に大きくなる。デモでは軌跡が外へ膨らんでいく渦巻きとして見せる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "振幅が保たれる", on: "振幅が育って膨らむ" },
  values: ["loop 8s", "count 60 · freq 8", "cycles 3 / loop · amp 0.45", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
