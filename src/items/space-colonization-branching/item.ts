/* 空間占拠法(誘引点による枝分かれ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "space-colonization-branching",
  cat: "procedural",
  kind: "shader",
  order: 2450,
  title: "空間占拠法(誘引点による枝分かれ)",
  aka: ["Space Colonization"],
  summary: "枝が空いた空間へ向かって伸び、樹木や血管らしい分岐構造になる。デモでは空間を埋める枝分かれとして見せ、まっすぐな幹だけとの対比で原理が読めるようにする。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "まっすぐな幹だけ", on: "空間を埋める枝分かれ" },
  values: ["loop 8s", "count 50 · freq 11", "cycles 3 / loop · amp 0.51", "#606c38 → #dda15e → #283618"],
};
export default meta;
