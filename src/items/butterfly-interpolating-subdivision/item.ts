/* Butterfly細分割(補間型) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "butterfly-interpolating-subdivision",
  cat: "geometryproc",
  kind: "shader",
  order: 2030,
  title: "Butterfly細分割(補間型)",
  aka: ["Butterfly Subdivision"],
  summary: "元の頂点を動かさず、辺の両側の頂点配置から新頂点位置を補間して曲面を通す。デモでは元の頂点が固定されたまま、その間へ新しい点が差し込まれて面が増える様子として見せる。",
  loop: 6,
  uses: ["diagram", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "元の頂点だけの粗い面", on: "元頂点を通る細分面" },
  values: ["loop 6s", "count 30 · freq 5", "cycles 3 / loop · amp 0.28", "#f2cc8f → #3d405b → #81b29a"],
};
export default meta;
