/* XPBD布拘束のコンプライアンス配分 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "xpbd-cloth-constraints",
  cat: "deform",
  kind: "shader",
  order: 2150,
  title: "XPBD布拘束のコンプライアンス配分",
  aka: ["XPBD Cloth Compliance"],
  summary: "伸縮・せん断・曲げの布拘束ごとにコンプライアンスを配分し、反復回数や時間刻みに依存しにくい硬さの違いを実現する。デモでは伸びにくく曲がりやすい布の垂れ方が、反復を増やしてもほぼ変わらない様子として見せる。",
  loop: 6,
  uses: ["product", "diagram"],
  impressions: ["calm", "dreamy"],
  compare: { off: "反復回数で硬さが変わる布", on: "種別ごとに硬さを配分した布" },
  values: ["loop 6s", "count 55 · freq 6", "cycles 2 / loop · amp 0.23", "#4361ee → #b8f1cc → #f72585"],
};
export default meta;
