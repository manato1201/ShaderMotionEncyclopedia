/* 衝突の跳ね返り(インパルス) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "impulse-momentum-solver",
  cat: "motion-physics",
  kind: "motion",
  order: 170,
  title: "衝突の跳ね返り(インパルス)",
  aka: ["Impulse-Based Solver"],
  summary: "接触の瞬間に速度だけを書き換えると、剛い衝突でも大きな力を積分せずに済む。ビリヤードの球同士が当たった瞬間に速度が入れ替わる様子を、接近と反発の残像付きで見せ、めり込みながら押し合う解き方と比べる。",
  loop: 4,
  uses: ["ui", "product"],
  impressions: ["explanatory", "bold"],
  compare: { off: "めり込みながらゆっくり押し合う", on: "当たった瞬間に速度が入れ替わる" },
  values: ["loop 4s", "反発係数 1.00", "めり込み 0cm / 最大 18cm", "等質量で速度交換", "残像 5つずつ"],
};
export default meta;
