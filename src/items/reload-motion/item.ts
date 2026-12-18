/* リロード — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "reload-motion",
  cat: "motion-character",
  kind: "motion",
  order: 270,
  title: "リロード",
  aka: ["Reload", "マガジン交換", "弾倉交換"],
  summary:
    "構えた銃のマガジンを外して落とし、腰のポーチから新しいマガジンを挿して、チャージングハンドルを引いて再び構える。手元に寄った構図で、落ちる空マガジンの残像まで見せる。手とマガジンの区間を分けて動かすと、無防備な一瞬まで含めたリロードになる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["tense", "explanatory"],
  compare: { off: "一瞬で入れ替わる", on: "マガジンを替えるリロード" },
  values: [
    "loop 6s",
    "外す 1.2–1.7s · 落下 0.6s",
    "挿す 2.9–3.6s",
    "ボルトを引く 3.6–4.3s",
    "落下の残像 3つ",
  ],
  related: ["jump-arc", "crouch-stand", "follow-through"],
};
export default meta;
