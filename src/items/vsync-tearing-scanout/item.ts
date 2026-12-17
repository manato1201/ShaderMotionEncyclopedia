/* 垂直同期とティアリング(走査中の書き換え) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vsync-tearing-scanout",
  cat: "interpolation",
  kind: "motion",
  order: 2450,
  title: "垂直同期とティアリング(走査中の書き換え)",
  aka: ["VSync and Tearing"],
  summary: "走査が終わるまで書き換えを待てば境目は消えるが、その分だけ表示の遅れが増える。デモでは縞模様の板として、境目で前後の絵がずれる考え方を見せる。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "境目なく一枚の絵", on: "境目で前後がずれる絵" },
  values: ["loop 4s", "count 48 · freq 9", "cycles 4 / loop · amp 0.55", "#9b5de5 → #00f5d4 → #fee440"],
};
export default meta;
