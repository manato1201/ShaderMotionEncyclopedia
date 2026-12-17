/* 層化ジッター標本 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "stratified-jitter-sampling",
  cat: "sampling",
  kind: "shader",
  order: 2110,
  title: "層化ジッター標本",
  aka: ["Stratified Jittered Sampling"],
  summary: "全体を区画に割り、各区画から一点だけ選ぶと、固まりも空白もできにくい。デモでは点群の散らばりとして、均一さと不規則さの両立をなぞらえる。",
  loop: 4,
  uses: ["diagram", "product"],
  impressions: ["explanatory", "bold"],
  compare: { off: "完全な乱数では固まりと空白が出る", on: "各区画に一点で均一に散る" },
  values: ["loop 4s", "count 66 · freq 14", "cycles 3 / loop · amp 0.48", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
