/* ジャンプフラッド法 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "jump-flood-distance",
  cat: "sdf",
  kind: "shader",
  order: 2260,
  title: "ジャンプフラッド法",
  aka: ["Jump Flood Algorithm"],
  summary: "歩幅を半分ずつ減らしながら種の情報を広げ、各画素が最寄りの種の候補を知る。デモでは点群の広がりとして、伝播の段階ごとに距離が広がる考え方をなぞらえる。",
  loop: 5,
  uses: ["diagram", "product"],
  impressions: ["calm", "soft"],
  compare: { off: "全画素と全種を総当たりする", on: "歩幅を減らしながら伝播する" },
  values: ["loop 5s", "count 98 · freq 11", "cycles 3 / loop · amp 0.54", "#5f0f40 → #9a031e → #fb8b24"],
};
export default meta;
