/* CCD逆運動学の収束と局所解 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ccd-inverse-kinematics",
  cat: "deform",
  kind: "shader",
  order: 2220,
  title: "CCD逆運動学の収束と局所解",
  aka: ["CCD Convergence"],
  summary: "末端に近い関節から順に回す反復は初期姿勢と回す順序に依存し、目標へ届いても姿勢が一意に決まらないことがある。デモでは初期姿勢の違いで、同じ目標へ違う曲がり方で届く様子として見せる。",
  loop: 10,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "初期姿勢で決まる曲がり方", on: "同じ目標への異なる到達姿勢" },
  values: ["loop 10s", "count 24 · freq 13", "cycles 1 / loop · amp 0.18", "#2ec4b6 → #f4f1de → #e07a5f"],
};
export default meta;
