/* 摩擦で止まる(滑走距離) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "friction-slide",
  cat: "motion-physics",
  kind: "motion",
  order: 150,
  title: "摩擦で止まる(滑走距離)",
  aka: ["Friction Slide", "動摩擦", "滑走距離"],
  summary: "滑る物体は動摩擦で一定の減速度を受け、初速の二乗に比例した距離で止まる。摩擦係数を変えると、止まるまでの距離と時間がはっきり変わる。",
  loop: 5,
  uses: ["game", "diagram", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "摩擦が小さい(μ 0.09)", on: "摩擦が大きい(μ 0.36)" },
  values: ["v0 1.8 · g 5", "μ 0.36 → 1.0s · 0.9 で止まる", "a = μ·g", "距離 = v0² / (2·μ·g)"],
  related: ["collision-bounce-balls", "rolling-ball", "wind-force-push"]
};
export default meta;
