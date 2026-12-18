/* 遮蔽の裏で入れ替える出現 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "occlusion-hidden-swap",
  cat: "motion-special",
  kind: "motion",
  order: 110,
  title: "遮蔽の裏で入れ替える出現",
  aka: ["Occlusion-Hidden Swap"],
  summary: "完全に隠れている時間さえあれば、その間に何が替わっても観る人は切れ目を見ない。バスが中央を塞ぐ裏で赤い車が青いボートに替わり、両端の残像が入れ替えの前後を示す。遮蔽物の通過と入れ替えのタイミングを一致させるのが、出現・変身・ワープ演出の要。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["soft", "calm"],
  compare: { off: "見えている場所で替わる", on: "バスの裏で車↔ボートが入れ替わる" },
  values: ["loop 10s", "遮蔽物 バス幅 3.2 m", "両端に前後の残像"],
};
export default meta;
