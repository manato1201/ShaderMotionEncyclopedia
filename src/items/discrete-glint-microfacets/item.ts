/* 離散微小面のグリント — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "discrete-glint-microfacets",
  cat: "lighting",
  kind: "shader",
  order: 2210,
  title: "離散微小面のグリント",
  aka: ["Discrete Microfacet Glints"],
  summary: "雪やメタリック塗装では個々の小鏡が偶然そろった時だけ鋭く光り、瞬きとして見える。デモでは点群の中に点状の閃きが散る様子として見せる。",
  loop: 4,
  uses: ["product", "diagram"],
  impressions: ["immersive", "soft"],
  compare: { off: "滑らかに広がる艶", on: "点状に瞬く閃き" },
  values: ["loop 4s", "count 64 · freq 4", "cycles 4 / loop · amp 0.5", "#a7f3d0 → #38bdf8 → #1e293b"],
};
export default meta;
