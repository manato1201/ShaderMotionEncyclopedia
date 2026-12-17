/* 分散シャドウマップ(平均と分散) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "variance-shadow-maps",
  cat: "lighting",
  kind: "shader",
  order: 2320,
  title: "分散シャドウマップ(平均と分散)",
  aka: ["Variance Shadow Maps"],
  summary: "深度のモーメントを保存すると影地図を通常のテクスチャとしてぼかせるため、大きな柔らかい影を安く作れる。デモではぼかした深度分布から影の濃さが決まる板として見せる。",
  loop: 6,
  uses: ["film", "product"],
  impressions: ["immersive", "soft"],
  compare: { off: "ぼかせない二値の影", on: "ぼかせる統計量の影" },
  values: ["loop 6s", "count 30 · freq 13", "cycles 3 / loop · amp 0.32", "#ef476f → #118ab2 → #ffd166"],
};
export default meta;
