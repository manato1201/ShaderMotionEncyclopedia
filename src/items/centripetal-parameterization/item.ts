/* 求心パラメータ化(弦長の平方根で割り当てる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "centripetal-parameterization",
  cat: "interpolation",
  kind: "motion",
  order: 2140,
  title: "求心パラメータ化(弦長の平方根で割り当てる)",
  aka: ["Centripetal Parameterization"],
  summary: "点間隔の割り当て方だけで同じ点列の膨らみが変わり、求心方式は鋭い折り返しを抑えやすい。デモでは間隔の偏った点列でも暴れにくい軌跡として見せる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "間隔の偏りで暴れる曲線", on: "偏っても暴れにくい曲線" },
  values: ["loop 8s", "count 34 · freq 3", "cycles 2 / loop · amp 0.45", "#06d6a0 → #118ab2 → #ffd166"],
};
export default meta;
