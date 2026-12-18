/* 輪状配置(放射状の花びら) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "polar-repetition",
  cat: "shader-procedural",
  kind: "shader",
  order: 380,
  title: "輪状配置(放射状の花びら)",
  aka: ["Polar Domain Repetition"],
  summary: "同じ花びらを中心の周りに等角度で繰り返すと花の形になる。放射状の配置は花・車輪・魔法陣など、回転対称な物の基本の作り方。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["soft", "calm"],
  compare: { off: "一直線に並べただけの列", on: "等角度で輪になる" },
  values: ["loop 6s", "外側 12枚 × 30°", "内側 8枚 × 45°"],
};
export default meta;
