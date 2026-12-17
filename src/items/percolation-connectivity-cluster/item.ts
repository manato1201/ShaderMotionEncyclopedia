/* パーコレーション(連結の臨界) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "percolation-connectivity-cluster",
  cat: "procedural",
  kind: "shader",
  order: 2480,
  title: "パーコレーション(連結の臨界)",
  aka: ["Percolation"],
  summary: "確率が臨界付近に達すると、ばらばらだった塊が急に全体へつながりやすくなる。デモでは全体を貫くつながりとして見せ、孤立した小さな塊との対比で原理が読めるようにする。",
  loop: 5,
  uses: ["product", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "孤立した小さな塊", on: "全体を貫くつながり" },
  values: ["loop 5s", "count 71 · freq 12", "cycles 2 / loop · amp 0.24", "#577590 → #f3ca40 → #f2f2f2"],
};
export default meta;
