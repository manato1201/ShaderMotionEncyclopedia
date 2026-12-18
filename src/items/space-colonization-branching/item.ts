/* 枝分かれする樹木(空間占拠) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "space-colonization-branching",
  cat: "shader-procedural",
  kind: "shader",
  order: 550,
  title: "枝分かれする樹木(空間占拠)",
  aka: ["Space Colonization"],
  summary: "枝先が樹冠の空きへ向かって伸び、誘引点の近くを通ると枝分かれしていく。空間占拠法で、自然な樹形の木や血管の分岐を生成できる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["calm", "immersive"],
  compare: { off: "幹と太い枝だけの木", on: "樹冠の空きへ枝分かれして育つ" },
  values: ["loop 8s", "誘引点 260", "枝の歩幅 0.21"],
};
export default meta;
