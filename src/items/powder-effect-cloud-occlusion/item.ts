/* パウダー効果による雲の陰影 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "powder-effect-cloud-occlusion",
  cat: "volumetrics",
  kind: "shader",
  order: 2160,
  title: "パウダー効果による雲の陰影",
  aka: ["Powder Effect"],
  summary: "パウダー効果は光が入った直後の領域で散乱して戻る光が少ないことを近似し、雲の輪郭付近を暗く見せる。デモでは雲の縁だけが少し暗くなる様子として見せる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "縁まで一様に明るい", on: "縁が暗くなり立体感が出る" },
  values: ["loop 8s", "count 53 · freq 15", "cycles 3 / loop · amp 0.18", "#264653 → #2a9d8f → #e9c46a"],
};
export default meta;
