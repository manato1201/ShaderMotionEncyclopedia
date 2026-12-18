/* 速度を保つマッチ遷移 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "velocity-continuity-transition",
  cat: "motion-ui",
  kind: "motion",
  order: 500,
  title: "速度を保つマッチ遷移",
  aka: ["Velocity Continuity Transition"],
  summary: "左の昼の公園と右の夜の屋上を並べ、跳んだボールが場面の境界を越えても同じ速度と軌道のまま飛び続けると、場面転換が滑らかにつながる。残像が境界をまたいで連続する。",
  loop: 4,
  uses: ["film", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "境界で位置が跳んで切れる", on: "境界でも速度と軌道が続く" },
  values: ["loop 4s", "境界通過 1.0s・3.0s", "水平速度 2.7/s", "残像 8つ"],
};
export default meta;
