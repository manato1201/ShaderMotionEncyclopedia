/* 動きを減らす代替表現 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "reduced-motion-equivalence",
  cat: "motion-ui",
  kind: "motion",
  order: 340,
  title: "動きを減らす代替表現",
  aka: ["Reduced Motion Equivalence"],
  summary: "移動を抑えても、現れたことや順序が伝われば意味は失われない。デモでは2台の画面を並べ、左の大きく滑り込むカードと右のその場のフェードを対比させる。滑り込みをフェードに替えるのが、動きに敏感な人への配慮(prefers-reduced-motion)の基本。",
  loop: 4,
  uses: ["ui"],
  impressions: ["bold", "explanatory"],
  compare: { off: "大きく滑り込んで弾む", on: "その場のフェードで現れる" },
  values: ["loop 4s", "画面2台・カード各5枚", "代替側の移動距離 0 m"],
};
export default meta;
