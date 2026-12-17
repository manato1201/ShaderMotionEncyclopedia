/* 位置ベース動力学(PBD) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "position-based-dynamics-projection",
  cat: "physics",
  kind: "motion",
  order: 2170,
  title: "位置ベース動力学(PBD)",
  aka: ["Position Based Dynamics"],
  summary: "位置を直接直すので剛い拘束でも爆発しにくく、見た目の安定性を優先できる。デモでは伸びた距離が射影で元の長さへ戻される様子として見せる。",
  loop: 8,
  uses: ["diagram", "ui"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "力で引っ張って戻す", on: "位置を射影して戻す" },
  values: ["loop 8s", "count 60 · freq 8", "cycles 3 / loop · amp 0.45", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
