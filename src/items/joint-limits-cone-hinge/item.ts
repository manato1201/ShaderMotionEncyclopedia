/* 関節可動域の制限 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "joint-limits-cone-hinge",
  cat: "constraints",
  kind: "motion",
  order: 2070,
  title: "関節可動域の制限",
  aka: ["Joint Limits"],
  summary: "肘が逆向きに曲がらないよう範囲を定めることで、IKの解が解剖学的に妥当な姿勢に収まる。デモでは連なりの揺れの反転を、関節が限界で止まる模式として見せる。",
  loop: 5,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "関節がどこまでも回る", on: "限界角度で止まる" },
  values: ["loop 5s", "count 54 · freq 9", "cycles 3 / loop · amp 0.48", "#166534 → #86efac → #f97316"],
};
export default meta;
