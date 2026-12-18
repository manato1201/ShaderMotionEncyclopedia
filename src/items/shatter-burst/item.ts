/* 砕けて飛び散る — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shatter-burst",
  cat: "motion-physics",
  kind: "motion",
  order: 320,
  title: "砕けて飛び散る",
  aka: ["Shatter", "破砕", "プリフラクチャー"],
  summary: "箱を前もって小さな破片に分けておき、破裂の瞬間から破片ごとに初速を決めて放物線で飛ばす。回転は着地の瞬間にちょうど 90° の倍数になるようにするので、物理演算なしで破片が平らに着いて止まり、どの時刻も t だけで決まる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "一体のまま跳ねる", on: "破片が放物線で飛び散る" },
  values: ["24 個 · シード 5", "初速 1.4〜2.6 + 上 2.2", "g 9.8", "破裂 1.0s · 巻き戻し 6.0〜7.5s", "回転 = 90°·回数 / 着地まで"],
  related: ["bounce-decay", "domino-chain", "curl-particles"]
};
export default meta;
