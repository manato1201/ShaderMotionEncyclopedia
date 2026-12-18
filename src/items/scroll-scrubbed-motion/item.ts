/* スクロール連動UI(送る量で場面が進む) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "scroll-scrubbed-motion",
  cat: "motion-ui",
  kind: "motion",
  order: 380,
  title: "スクロール連動UI(送る量で場面が進む)",
  aka: ["Scroll-Driven Animation", "スクラブ"],
  summary: "スクロール量に応じて場面が進み、戻せば逆再生されるため、読む速度に合わせた演出になる。スマートフォンの画面で、onではスクロールバーの位置とカードの出現が連動し、offでは時間で勝手に進んでスクロールとずれる。",
  loop: 5,
  uses: ["ui", "product"],
  impressions: ["soft", "explanatory"],
  compare: { off: "時間で勝手に進む", on: "スクロール量に進行が追従する" },
  values: ["loop 5s", "スクロール 0〜100% 往復", "カード 5枚"],
};
export default meta;
