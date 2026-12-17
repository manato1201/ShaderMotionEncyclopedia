/* シルエットから内部詳細への出現順序 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "silhouette-to-detail-reveal",
  cat: "reveal",
  kind: "shader",
  order: 2220,
  title: "シルエットから内部詳細への出現順序",
  aka: ["Silhouette-to-Detail Reveal"],
  summary: "輪郭だけでも主題の同定はかなり進むため、先に形が定まると後の詳細は安心して読める。詳細から出すと、全体像が定まるまで読みが定まらない。デモでは輪郭だけの形に内部の模様が加わる流れとして見せる。",
  loop: 5,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "soft"],
  compare: { off: "詳細と輪郭が同時に来る形", on: "形が定まってから詳細が来る形" },
  values: ["loop 5s", "count 30 · freq 10", "cycles 2 / loop · amp 0.195", "#e76f51 → #2a9d8f → #f4a261"],
};
export default meta;
