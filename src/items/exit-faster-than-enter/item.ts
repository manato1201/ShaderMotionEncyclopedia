/* 退場は入場より速く弱く — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "exit-faster-than-enter",
  cat: "motion-ui",
  kind: "motion",
  order: 140,
  title: "退場は入場より速く弱く",
  aka: ["Exit-Enter Pairing"],
  summary: "画面が切り替わるとき、去る要素は短く弱く消し、来る要素は丁寧に入れる。注意が新しい内容へ移り、去るものに奪われない。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "退場と入場が同じ強さ", on: "退場は短く、入場は丁寧" },
  values: ["loop 6s", "enter 550ms", "exit 200ms"],
};
export default meta;
