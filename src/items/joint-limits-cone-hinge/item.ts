/* 肘が逆に曲がらない関節制限 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "joint-limits-cone-hinge",
  cat: "motion-blend",
  kind: "motion",
  order: 170,
  title: "肘が逆に曲がらない関節制限",
  aka: ["Joint Limits"],
  summary: "肘や膝が逆向きに曲がらないよう可動域を定めることで、IKの解が解剖学的に妥当な姿勢に収まる。全身が入る画角で右向きの人物が前方下の目標へ腕を伸ばし、肘はまっすぐで止まって肩が補う。肩を頂点とする可動域コーンと、禁止領域の赤い扇・逆向きに折れる赤い前腕が境界を示す。",
  loop: 5,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "肘が逆に折れる", on: "限界で止まり肩が補う" },
  values: ["loop 5s", "肘の限界0°", "可動域コーン半角22°", "角度の実測表示"],
};
export default meta;
