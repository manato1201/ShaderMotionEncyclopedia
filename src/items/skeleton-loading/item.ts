/* スケルトンローディング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "skeleton-loading",
  cat: "motion-ui",
  kind: "motion",
  order: 400,
  title: "スケルトンローディング",
  aka: ["Skeleton Loading", "スケルトンスクリーン", "プレースホルダー"],
  summary:
    "読み込み中に、内容の形をした灰色の骨組みを先に見せる表示。光の帯が左から右へ流れて進行を伝え、読み込みが終わると本物の内容に切り替わるので、待ち時間が短く感じられる。",
  loop: 6,
  uses: ["ui", "product"],
  impressions: ["calm", "explanatory"],
  compare: { off: "回る輪だけ", on: "骨組みに光の帯が流れる" },
  values: [
    "loop 6s",
    "読み込み 3.6s · シマー 1.2s/周",
    "バー 8 本",
    "切り替え 0.5s",
  ],
  related: ["blur-transition", "cross-dissolve-scenes", "color-wave-grid"],
};
export default meta;
