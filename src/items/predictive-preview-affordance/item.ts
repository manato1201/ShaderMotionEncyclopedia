/* 次のカードが覗くUI（横スクロールの予告） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "predictive-preview-affordance",
  cat: "motion-ui",
  kind: "motion",
  order: 320,
  title: "次のカードが覗くUI（横スクロールの予告）",
  aka: ["Predictive Preview"],
  summary: "カードの端に次の一部が覗いていれば、横へ送れることと送った先が予測できる。操作する前に次が見えることが、触ってみようという誘いになる。",
  loop: 6,
  uses: ["ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "次が見えず送れるか分からない", on: "次のカードが端に覗いている" },
  values: ["カード 5 枚", "覗き幅 カード幅の約 13%", "1 枚送るのに 1.2s"],
};
export default meta;
