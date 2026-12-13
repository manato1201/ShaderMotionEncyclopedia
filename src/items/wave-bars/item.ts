/* 波打つバーの列 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wave-bars",
  cat: "array",
  kind: "motion",
  order: 110,
  title: "波打つバーの列",
  aka: ["Wave Bars", "位相をずらしたバーの波"],
  summary: "一列に並んだバーが、隣と少しずつ位相をずらして伸び縮みする。位相差を位置に比例させるだけで、個々は上下するだけなのに、山が列に沿って進んで見える。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "そろって動く", on: "位相をずらして波に" },
  values: [
    "バー 21 本 · 間隔 0.32",
    "位相差 36°/本(2π/10)",
    "波長 10 本 = 3.2",
    "高さ 1.1 ± 0.75",
    "周期 4s · 山は 2.5 本/s で進む",
  ],
  related: ["radial-stagger", "cascade-fall"],
};
export default meta;
