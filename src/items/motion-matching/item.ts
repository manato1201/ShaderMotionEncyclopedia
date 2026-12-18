/* モーションマッチング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "motion-matching",
  cat: "motion-blend",
  kind: "motion",
  order: 230,
  title: "モーションマッチング",
  aka: ["Motion Matching", "モーションマッチング"],
  summary: "大量のモーションキャプチャの中から、今の姿勢と進みたい軌跡に最も合う断片を毎フレーム検索してつなぐ技法。ブレンドツリーのように速度と向きを切り替えるのではなく、実演の動きそのものを選ぶため、方向転換や加速が自然で足の滑りが少ない。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["explanatory", "immersive", "brisk"],
  compare: { off: "向きがカクッと切り替わり足が滑る", on: "軌跡に合う動きを選んで滑らかに曲がる" },
  values: ["loop 8s · 楕円軌跡を 1 周", "デモは検索せず軌跡に合わせる再現", "予測軌跡 1s 先まで・0.25s 刻み", "足の滑り on ほぼ 0", "向きの変化 連続"],
  related: ["walk-cycle-bob", "linear-blend-skinning", "retargeting-proportion-scale"]
};
export default meta;
