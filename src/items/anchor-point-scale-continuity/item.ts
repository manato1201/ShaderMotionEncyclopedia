/* 共有アンカーを固定する拡縮の連続性 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "anchor-point-scale-continuity",
  cat: "reveal",
  kind: "shader",
  order: 2180,
  title: "共有アンカーを固定する拡縮の連続性",
  aka: ["Anchor Point Scale Continuity"],
  summary: "中心がずれると、同じ物が別の場所へ移ったように見えて対応が追いにくくなる。共有する一点を固定すれば、大きさの変化だけが読み取れる。デモでは一点を固定して広がる形と、中心がずれる形として見せる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["calm", "explanatory"],
  compare: { off: "中心がずれて対応が崩れる拡縮", on: "基準点が保たれる拡縮" },
  values: ["loop 6s", "count 24 · freq 12", "cycles 2 / loop · amp 0.465", "#2a9d8f → #e9c46a → #264653"],
};
export default meta;
