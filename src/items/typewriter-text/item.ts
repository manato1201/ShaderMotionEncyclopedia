/* タイプライター — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = {
  id: "typewriter-text",
  cat: "motion-ui",
  kind: "motion",
  order: 490,
  title: "タイプライター",
  aka: ["Typewriter", "タイプ表示", "文字送り"],
  summary: "文字が1字ずつ打たれて現れるタイプライター表示。等幅フォントと点滅するカーソル、行末での改行を組み合わせると、端末や手紙が今まさに書かれている感じになる。UIの文字送りの基本形。",
  loop: 8,
  uses: ["ui", "game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "全文が一度に表示される", on: "1字ずつ打たれて現れる" },
  values: ["loop 8s", "3行 · 全文を5.6sで打つ", "カーソル 2回/s 点滅", "最後に巻き戻して消す"],
  related: ["stagger-reading-order", "fade-to-black"],
};
export default meta;
