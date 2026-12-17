/* スミスのマスキング・シャドーイング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "smith-masking-shadowing",
  cat: "lighting",
  kind: "shader",
  order: 2040,
  title: "スミスのマスキング・シャドーイング",
  aka: ["Smith Masking-Shadowing"],
  summary: "粗い面では微小面が互いを隠すため、G項だけを見ると斜め方向ほど反射が抑えられる。デモでは球の縁側でG項の抑制とフレネルの増強が競合する様子として見せる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "遮蔽のない明るい縁", on: "斜入射で沈む艶" },
  values: ["loop 10s", "count 16 · freq 10", "cycles 2 / loop · amp 0.2", "#fbbf24 → #f472b6 → #312e81"],
};
export default meta;
