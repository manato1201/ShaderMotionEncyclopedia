/* ねじれた腕の太さを保つ(DQスキニング) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dual-quaternion-skinning",
  cat: "motion-blend",
  kind: "motion",
  order: 120,
  title: "ねじれた腕の太さを保つ(DQスキニング)",
  aka: ["Dual Quaternion Skinning"],
  summary: "関節を大きくねじると、行列の平均でブレンドするスキニングでは断面が潰れる。回転として補間するデュアルクォータニオンでは、袖の腕をねじっても太さが保たれる。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "ねじると関節付近が潰れる", on: "ねじっても腕の太さが保たれる" },
  values: ["loop 10s", "ねじれ 最大 160°", "中間断面の半径比 1.00 / 0.17", "縞でねじれを追跡"],
};
export default meta;
