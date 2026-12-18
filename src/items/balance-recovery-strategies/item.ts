/* よろけ回復(足首・股関節・踏み出し) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "balance-recovery-strategies",
  cat: "motion-character",
  kind: "motion",
  order: 30,
  title: "よろけ回復(足首・股関節・踏み出し)",
  aka: ["Balance Recovery Strategies"],
  summary: "横から押された人物は、乱れの大きさで対処を切り替える。小さければ足首、大きければ股関節と腕、さらに大きければ踏み出して支持基底を移す。",
  loop: 10,
  uses: ["film", "product"],
  impressions: ["bold", "explanatory"],
  compare: { off: "いつも足首だけで受けて倒れる", on: "乱れの大きさで対処が切り替わる" },
  values: ["loop 10s", "push levels 3", "腰の移動 最大 0.42m"],
};
export default meta;
