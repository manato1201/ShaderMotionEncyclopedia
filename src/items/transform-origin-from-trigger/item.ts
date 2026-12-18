/* 押した場所から広がるUI遷移 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "transform-origin-from-trigger",
  cat: "motion-ui",
  kind: "motion",
  order: 480,
  title: "押した場所から広がるUI遷移",
  aka: ["Transform Origin", "共有要素遷移"],
  summary: "要素が押した場所から広がると、どこから何が出たかが一目で分かる。ホーム画面のアイコンを押してカードが開く場面で、onではカードがアイコンの位置から広がって同じ場所へ戻り、offでは画面中心から無関係に広がる。",
  loop: 10,
  uses: ["ui", "film"],
  impressions: ["bold", "explanatory"],
  compare: { off: "中心から無関係に広がる", on: "押したアイコンから広がる" },
  values: ["loop 10s", "開く→保持→閉じる", "起点 右下アイコン"],
};
export default meta;
