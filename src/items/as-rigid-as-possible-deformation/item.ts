/* ARAP変形(剛体に近づける) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "as-rigid-as-possible-deformation",
  cat: "deform",
  kind: "shader",
  order: 2090,
  title: "ARAP変形(剛体に近づける)",
  aka: ["As-Rigid-As-Possible"],
  summary: "各頂点近傍が回転だけの剛体変換に近づくエネルギーを最小化し、伸縮を抑えて変形する。デモでは端を引いても部分部分の形が保たれ、全体が曲がるように変形する様子として見せる。",
  loop: 5,
  uses: ["product", "diagram"],
  impressions: ["calm", "dreamy"],
  compare: { off: "伸びてしまう変形", on: "局所の形を保つ変形" },
  values: ["loop 5s", "count 93 · freq 14", "cycles 4 / loop · amp 0.33", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
