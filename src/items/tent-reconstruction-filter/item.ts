/* テント型再構成フィルタ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "tent-reconstruction-filter",
  cat: "sampling",
  kind: "shader",
  order: 2190,
  title: "テント型再構成フィルタ",
  aka: ["Tent Reconstruction Filter"],
  summary: "近い標本ほど強く効く三角形の重みでつなぐと、段差のない滑らかな面が得られる。デモでは曲線に並ぶ粒として、標本間を直線的につなぐ再構成をなぞらえる。",
  loop: 8,
  uses: ["diagram", "product"],
  impressions: ["explanatory", "bold"],
  compare: { off: "最も近い点だけの段差", on: "直線でつながる滑らかな面" },
  values: ["loop 8s", "count 90 · freq 15", "cycles 3 / loop · amp 0.24", "#606c38 → #dda15e → #fefae0"],
};
export default meta;
