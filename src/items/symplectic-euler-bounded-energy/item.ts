/* 半陰的オイラーの有界エネルギー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "symplectic-euler-bounded-energy",
  cat: "physics",
  kind: "motion",
  order: 2020,
  title: "半陰的オイラーの有界エネルギー",
  aka: ["Semi-Implicit Euler"],
  summary: "更新順序を入れ替えるだけで、振幅は育ち続けず一定の範囲で揺れ続けるようになる。デモでは軌跡が閉じた輪の近くにとどまる様子として見せる。",
  loop: 6,
  uses: ["ui", "product"],
  impressions: ["soft", "calm"],
  compare: { off: "振幅が育ち続ける", on: "振幅が範囲内にとどまる" },
  values: ["loop 6s", "count 72 · freq 10", "cycles 1 / loop · amp 0.25", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
