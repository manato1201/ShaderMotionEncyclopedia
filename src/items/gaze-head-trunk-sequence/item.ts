/* 振り向きの順序(視線→頭→体幹) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gaze-head-trunk-sequence",
  cat: "motion-character",
  kind: "motion",
  order: 130,
  title: "振り向きの順序(視線→頭→体幹)",
  aka: ["Gaze-Head-Trunk Sequence"],
  summary: "振り向きは一つの回転ではなく、視線が先に動き、頭、体幹の順に遅れてついてくる。光の蝶を追う胸像の左右に前後の段階の残像を置き、全身同時回転の機械的な動きと比べる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["soft", "calm"],
  compare: { off: "全身が同時に回る", on: "視線→頭→体幹の順に回る" },
  values: ["loop 5s", "体幹の遅れ 約 0.7 秒", "左右 1 往復 / loop", "残像 2体(±0.55秒)"],
};
export default meta;
