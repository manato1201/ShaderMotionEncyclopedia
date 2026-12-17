/* シュリンクラップ投影 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shrinkwrap-projection-deform",
  cat: "deform",
  kind: "shader",
  order: 2050,
  title: "シュリンクラップ投影",
  aka: ["Shrinkwrap Projection"],
  summary: "頂点を対象表面の最近点や法線方向へ投影して張り付け、別の形の表面に沿わせる。デモでは平らなシートが対象の凹凸に吸い付いて形を写し取る様子として見せる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "平らなシート", on: "表面に張り付いたシート" },
  values: ["loop 6s", "count 65 · freq 10", "cycles 4 / loop · amp 0.53", "#606c38 → #dda15e → #fefae0"],
};
export default meta;
