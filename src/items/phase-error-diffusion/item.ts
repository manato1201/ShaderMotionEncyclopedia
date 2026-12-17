/* 位相誤差の拡散 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "phase-error-diffusion",
  cat: "array",
  kind: "motion",
  order: 2030,
  title: "位相誤差の拡散",
  aka: ["Phase Error Diffusion"],
  summary: "丸め誤差を次の要素へ渡すと、粗い段階でも局所平均の位相はずれず、束の大きさが不均一になる。デモでは束の人数が少しずつ変わりながら波が進む様子として見せる。",
  loop: 6,
  uses: ["film", "product"],
  impressions: ["brisk", "bold"],
  compare: { off: "誤差を捨てて丸める", on: "誤差を繰り越して丸める" },
  values: ["loop 6s", "count 48 · freq 6", "cycles 2 / loop · amp 0.35", "#7209b7 → #4cc9f0 → #f7f7f7"],
};
export default meta;
