/* 粒子が集まって形になる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "particle-assemble",
  cat: "motion-physics",
  kind: "motion",
  order: 190,
  title: "粒子が集まって形になる",
  aka: ["Particle Assemble", "粒子の集合", "点の出現"],
  summary: "形の表面に置いた粒を、散らばった位置から目標の位置へ遅延つきで集める。集まる途中の粒を色で分けると、形が組み上がる流れそのものが見える。",
  loop: 6,
  uses: ["film", "product", "ui"],
  impressions: ["dreamy", "immersive"],
  compare: { off: "集まった形を透明度で出す", on: "粒子を集めて形にする" },
  values: ["集まる 2.5s · 散る 1.6s / 6s", "粒 900 個", "散らばり係数 1.1(距離 0.55〜1.65) · 遅延 0.55 まで", "粒の明るさ 2.2"],
  related: ["mosaic-assemble", "scale-pop-in", "edge-glow-dissolve"]
};
export default meta;
