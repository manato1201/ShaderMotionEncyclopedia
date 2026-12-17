/* プログレッシブメッシュとジオモーフ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "progressive-mesh-geomorph",
  cat: "geometryproc",
  kind: "shader",
  order: 2070,
  title: "プログレッシブメッシュとジオモーフ",
  aka: ["Progressive Mesh"],
  summary: "辺の崩壊履歴を記録し、逆再生の頂点分割で任意の面数へ戻し、切替時は位置を補間して滑らかに移す。デモでは面数が段階的に増減し、切替の瞬間に頂点が滑らかに移動する様子として見せる。",
  loop: 5,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "最も粗い基本メッシュ", on: "分割を戻した詳細メッシュ" },
  values: ["loop 5s", "count 58 · freq 9", "cycles 3 / loop · amp 0.48", "#00bbf9 → #00f5d4 → #f15bb5"],
};
export default meta;
