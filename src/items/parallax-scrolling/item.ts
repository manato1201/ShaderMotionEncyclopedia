/* パララックススクロール — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "parallax-scrolling",
  cat: "motion-ui",
  kind: "motion",
  order: 300,
  title: "パララックススクロール",
  aka: ["Parallax Scrolling", "視差スクロール", "多重スクロール"],
  summary: "遠くの層ほどゆっくり、近くの層ほど速く流すことで、平らな絵に奥行きを作る技法。横スクロールの背景や、スクロールに連動する Web ページの演出で使われる。",
  loop: 8,
  uses: ["ui", "game", "film"],
  impressions: ["immersive", "calm"],
  compare: { off: "全ての層が同じ速さ", on: "遠い層は遅く、近い層は速く" },
  values: ["loop 8s", "速さ比 遠:中:近 = 1:2:3", "遠 0.60 / 中 1.20 / 近 1.80 /s", "層ごとに絵を横に繰り返す", "継ぎ目なし"],
  related: ["scroll-scrubbed-motion", "slide-push", "walk-cycle-bob"]
};
export default meta;
