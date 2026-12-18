/* IKのポールベクター(肘の向き) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pole-vector-bend-plane",
  cat: "motion-blend",
  kind: "motion",
  order: 250,
  title: "IKのポールベクター(肘の向き)",
  aka: ["Pole Vector"],
  summary: "手の目標位置だけでは肘の向きが決まらない。補助点(ポール)を置くと、肘は肩・手・ポールの平面の中でポールの側へ曲がる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["tense", "explanatory"],
  compare: { off: "肘は下へ落ちるだけ", on: "補助点で肘の向きを指定" },
  values: ["loop 4s", "upper 0.62m", "fore 0.58m"],
};
export default meta;
