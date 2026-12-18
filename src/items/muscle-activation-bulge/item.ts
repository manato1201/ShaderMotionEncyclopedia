/* 筋肉の収縮と断面積(体積保存モデル) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "muscle-activation-bulge",
  cat: "motion-character",
  kind: "motion",
  order: 210,
  title: "筋肉の収縮と断面積(体積保存モデル)",
  aka: ["Muscle Volume Preservation"],
  summary: "筋肉の長さが縮む割合に対して断面積を逆比例で増やし、体積を保ちながら力こぶを作る。デモでは肘を曲げて上腕の筋肉が短くなるほど、断面が太くなっていく様子として見せる。",
  loop: 5,
  uses: ["ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "長さだけ縮む上腕", on: "断面積が増えて体積を保つ上腕" },
  values: ["loop 5s", "count 83 · freq 10", "cycles 2 / loop · amp 0.43", "#9b5de5 → #f15bb5 → #fee440"],
};
export default meta;
