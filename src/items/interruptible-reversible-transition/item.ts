/* 割り込み可能で可逆な遷移(ドロワー) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "interruptible-reversible-transition",
  cat: "motion-ui",
  kind: "motion",
  order: 210,
  title: "割り込み可能で可逆な遷移(ドロワー)",
  aka: ["Interruptible Transition"],
  summary: "メニューのドロワーが開く途中で気が変わっても、現在の位置から滑らかに戻れる。操作が詰まらず、何度反転しても位置が跳ばない。",
  loop: 8,
  uses: ["ui", "game"],
  impressions: ["bold", "explanatory"],
  compare: { off: "終わるまで受け付けない", on: "途中から現在位置で反転" },
  values: ["loop 8s", "移動 1.6s", "タップ 4 回"],
};
export default meta;
