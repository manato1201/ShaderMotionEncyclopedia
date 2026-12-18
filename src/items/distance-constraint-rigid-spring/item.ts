/* 伸びない鎖・ロープ(距離拘束) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "distance-constraint-rigid-spring",
  cat: "motion-physics",
  kind: "motion",
  order: 110,
  title: "伸びない鎖・ロープ(距離拘束)",
  aka: ["Distance Constraint"],
  summary: "ロープの長さや関節間の距離を保つ拘束。鎖・吊り橋・クレーンの荷のように、伸び縮みしない構造の動きを作る基礎になる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["calm", "soft"],
  compare: { off: "間隔が伸び縮みする", on: "輪の間隔が一定に保たれる" },
  values: ["loop 4s", "輪21個", "間隔のばらつき表示"],
};
export default meta;
