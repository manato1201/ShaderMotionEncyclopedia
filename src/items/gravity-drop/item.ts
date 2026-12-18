/* 自由落下(加速しながら落ちる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gravity-drop",
  cat: "motion-physics",
  kind: "motion",
  order: 160,
  title: "自由落下(加速しながら落ちる)",
  aka: ["Gravity Drop", "自由落下", "等加速度運動"],
  summary: "静止から落とした球は、速さが時間に比例して増え、落ちた距離は時間の二乗で伸びる。等間隔の時刻の残像を並べると、間隔が下ほど広がることで加速が目に見える。",
  loop: 4,
  uses: ["diagram", "game", "film"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "等速で落ちる", on: "重力で加速して落ちる" },
  values: ["g 3.2 · h 1.6 · 落下 1.0s", "y = h − ½·g·τ²", "着地の速さ 3.2", "残像 約0.11s 間隔（1/9s）"],
  related: ["bounce-decay", "projectile-motion", "friction-slide"]
};
export default meta;
