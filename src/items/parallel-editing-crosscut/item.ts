/* 並行編集で同時進行を示す — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "parallel-editing-crosscut",
  cat: "motion-special",
  kind: "motion",
  order: 120,
  title: "並行編集で同時進行を示す",
  aka: ["Parallel Editing"],
  summary: "駅へ近づく列車と駅へ走る人物を交互にカットすると、観客は両方が同時進行だと理解する。デモでは2場面を並べ、カット中の側だけ明るくして両方が進み続けることを見せる。切り替え間隔を短くするほど合流への緊張が高まる。",
  loop: 10,
  uses: ["film", "product"],
  impressions: ["soft", "calm"],
  compare: { off: "順番に見せる", on: "交互カットで同時進行" },
  values: ["loop 10s", "shots A/B", "rendezvous 8.6s"],
};
export default meta;
