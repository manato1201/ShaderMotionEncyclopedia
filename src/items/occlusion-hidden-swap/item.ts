/* 遮蔽の裏で入れ替える出現 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "occlusion-hidden-swap",
  cat: "reveal",
  kind: "shader",
  order: 2200,
  title: "遮蔽の裏で入れ替える出現",
  aka: ["Occlusion-Hidden Swap"],
  summary: "完全に隠れている時間さえあれば、その間に何が替わっても観る人は切れ目を見ない。遮蔽物の通過速度と入れ替えのタイミングの一致が要になる。デモでは前景が横切る裏で中身が替わる要素として見せる。",
  loop: 10,
  uses: ["film", "diagram"],
  impressions: ["soft", "calm"],
  compare: { off: "切れ目が見える入れ替え", on: "遮蔽に隠れた入れ替え" },
  values: ["loop 10s", "count 54 · freq 4", "cycles 4 / loop · amp 0.555", "#7209b7 → #4cc9f0 → #f72585"],
};
export default meta;
