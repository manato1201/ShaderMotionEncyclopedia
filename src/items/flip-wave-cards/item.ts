/* めくる波(カードを列ごとに返す) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "flip-wave-cards",
  cat: "array",
  kind: "motion",
  order: 1090,
  title: "めくる波(カードを列ごとに返す)",
  aka: ["Flip Wave Cards", "カードの反転"],
  summary: "壁に並べたカードを、左の列から順に横軸で 180 度めくる。めくる途中ではカードが薄く見え、裏の差し色の面が現れるので、波の前線が色の境目として進む。",
  loop: 6,
  uses: ["ui", "film", "product"],
  impressions: ["brisk", "bold"],
  compare: { off: "全部いっせいにめくる", on: "左の列から順にめくる" },
  values: ["7×4 = 28 枚 · 列間隔 0.68 · 行間隔 0.82", "遅れ = 列 / 6 × 2.0s", "開始 0.4s · めくる時間 0.8s", "回転 180°"],
  related: ["rotate-wave-grid", "grid-wave-delay", "domino-chain"],
};
export default meta;
