/* ReSTIR GI(経路の再利用) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "restir-gi-reservoirs",
  cat: "lighting",
  kind: "shader",
  order: 2810,
  title: "ReSTIR GI(経路の再利用)",
  aka: ["ReSTIR Global Illumination"],
  summary: "良い跳ね返り経路は隣の画素や前フレームでも有効なことが多いため、候補を再利用すると少ないレイで安定する。デモでは粒立ちが再利用で均される様子として見せる。",
  loop: 4,
  uses: ["game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "毎回独立に経路を引く", on: "候補を再利用して均す" },
  values: ["loop 4s", "count 19 · freq 4", "cycles 3 / loop · amp 0.52", "#90caf9 → #1b263b → #f1fa8c"],
};
export default meta;
