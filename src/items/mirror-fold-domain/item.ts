/* 鏡像で折るドメイン — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "mirror-fold-domain",
  cat: "sdf",
  kind: "shader",
  order: 2120,
  title: "鏡像で折るドメイン",
  aka: ["Mirror Domain Folding"],
  summary: "折り目の面では形が鏡像と接し、対称性が自動で保たれる。デモでは片側の形が折り返されて全体になる様子を模式的に見せる。",
  loop: 5,
  uses: ["game", "ui"],
  impressions: ["soft", "dreamy"],
  compare: { off: "対称な形を両側に定義する", on: "空間を折って片側だけ定義する" },
  values: ["loop 5s", "count 89 · freq 8", "cycles 4 / loop · amp 0.27", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
